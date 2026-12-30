#!/usr/bin/env node
/**
 * Zero-dependency renderer for SDLC Status Board (Level 1 & Level 2).
 *
 * Level 1 (Single Change — default):
 *   node render-board.mjs --data <path/to/status.json> [--out <path/to/status.html>]
 *
 * Level 2 (Portfolio Board across all active + grace-period changes):
 *   node render-board.mjs --mode portfolio --working-on <path/to/working-on> \
 *     [--out <path/to/board.html>] [--project "Project Name"] [--deferred <path/to/deferred/README.md>]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHANGE_TEMPLATE = path.resolve(__dirname, "../templates/status-board.html");
const PORTFOLIO_TEMPLATE = path.resolve(__dirname, "../templates/portfolio-board.html");
const PLACEHOLDER = "/*__SDLC_DATA__*/{}";

function parseArgs(argv) {
  const args = { mode: "change", embedDocs: true };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--mode" || token === "-m") args.mode = argv[++i];
    else if (token === "--data" || token === "-d") args.data = argv[++i];
    else if (token === "--working-on" || token === "-w") args.workingOn = argv[++i];
    else if (token === "--out" || token === "-o") args.out = argv[++i];
    else if (token === "--template" || token === "-t") args.template = argv[++i];
    else if (token === "--project" || token === "-p") args.project = argv[++i];
    else if (token === "--deferred") args.deferred = argv[++i];
    else if (token === "--no-embed-docs") args.embedDocs = false;
    else if (token === "--help" || token === "-h") args.help = true;
  }
  return args;
}

function fail(message) {
  console.error(`[status-board] Error: ${message}`);
  process.exit(1);
}

function escapeForScriptTag(obj) {
  return JSON.stringify(obj, null, 2)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function renderTemplate(templatePath, payload, outPath) {
  if (!fs.existsSync(templatePath)) fail(`Template file not found: ${templatePath}`);
  const templateHtml = fs.readFileSync(templatePath, "utf8");
  if (!templateHtml.includes(PLACEHOLDER)) {
    fail(`Template ${templatePath} does not contain required placeholder "${PLACEHOLDER}"`);
  }
  const renderedHtml = templateHtml.replace(PLACEHOLDER, escapeForScriptTag(payload));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, renderedHtml, "utf8");
}

function scanBucket(workingOnDir, bucketName) {
  const bucketDir = path.join(workingOnDir, bucketName);
  if (!fs.existsSync(bucketDir)) return [];
  const entries = fs.readdirSync(bucketDir, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const statusPath = path.join(bucketDir, entry.name, "status.json");
    if (!fs.existsSync(statusPath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(statusPath, "utf8"));
      parsed.lifecycleBucket = bucketName;
      if (!parsed.change) parsed.change = {};
      if (!parsed.change.slug) parsed.change.slug = entry.name;
      const htmlPath = path.join(bucketDir, entry.name, "status.html");
      if (fs.existsSync(htmlPath)) {
        parsed.detailHtmlPath = `./${bucketName}/${entry.name}/status.html`;
      }
      results.push(parsed);
    } catch (err) {
      console.warn(`[status-board] Warning: skipping invalid JSON at ${statusPath}: ${err.message}`);
    }
  }
  return results;
}

function parseDeferredReadme(readmePath) {
  if (!readmePath || !fs.existsSync(readmePath)) return [];
  const lines = fs.readFileSync(readmePath, "utf8").split(/\r?\n/);
  const items = [];
  let currentCategory = "deferred";

  for (const line of lines) {
    const heading = line.match(/^##+\s+(.+)/);
    if (heading) {
      currentCategory = heading[1].replace(/[*_`]/g, "").trim();
      continue;
    }
    // Match Markdown table rows like: | ID | Title | Owner | Status | ...
    if (!line.trim().startsWith("|")) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length < 2) continue;
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (/^(id|item|ref)$/i.test(cells[0].replace(/[*_`]/g, ""))) continue;
    if (/^(none|—|-|\(none\))$/i.test(cells[0])) continue;

    const clean = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim();
    items.push({
      id: clean(cells[0]),
      category: currentCategory,
      title: clean(cells[1] || ""),
      owner: clean(cells[2] || "—"),
      status: clean(cells[3] || "Open")
    });
  }
  return items;
}

function validateStatusPayload(parsed, dataPath) {
  for (const key of ["change", "stage", "slices"]) {
    if (!(key in parsed)) {
      fail(`Missing required top-level key "${key}" in ${dataPath}`);
    }
  }

  const arch = parsed.architectureImpact;
  if (!arch) return;

  const nodeIds = new Set();
  const externals = Array.isArray(arch.externalTouchpoints) ? arch.externalTouchpoints : [];
  externals.forEach((e) => {
    if (e && (e.id || e.name)) nodeIds.add(e.id || e.name);
  });

  const layers = arch.dddLayers || {};
  for (const layerKey of ["primaryAdapters", "application", "domain", "secondaryAdapters"]) {
    const items = Array.isArray(layers[layerKey]) ? layers[layerKey] : [];
    items.forEach((it) => {
      if (it && (it.id || it.name)) nodeIds.add(it.id || it.name);
    });
  }

  const edges = Array.isArray(arch.edges) ? arch.edges : [];
  const broken = [];
  edges.forEach((edge, idx) => {
    if (!edge || !edge.from || !edge.to) {
      broken.push(`edges[${idx}]: missing "from" or "to"`);
      return;
    }
    if (!nodeIds.has(edge.from)) broken.push(`edges[${idx}].from="${edge.from}" not found in any node id/name`);
    if (!nodeIds.has(edge.to)) broken.push(`edges[${idx}].to="${edge.to}" not found in any node id/name`);
  });

  if (broken.length) {
    fail(
      `Invalid architectureImpact.edges in ${dataPath}:\n  - ${broken.join("\n  - ")}\n  Known node IDs: ${Array.from(nodeIds).join(", ")}`
    );
  }
}

function countPlanPhaseCheckboxes(filePath) {
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  let inFence = false;
  let inPhase = false;
  let done = 0;
  let todo = 0;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (/^###\s+Phase\b/i.test(line)) {
      inPhase = true;
      continue;
    }
    if (/^##\s+/.test(line)) {
      inPhase = false;
      continue;
    }
    if (!inPhase) continue;
    if (/^\s*[-*]\s+\[[xX]\]/.test(line)) done += 1;
    else if (/^\s*[-*]\s+\[ \]/.test(line)) todo += 1;
  }
  return { done, todo, total: done + todo };
}

function lintStatusPayload(parsed, dataPath) {
  const warnings = [];
  const baseDir = path.dirname(dataPath);

  // 1. Architecture layer boundaries & external touchpoint direction
  const arch = parsed.architectureImpact;
  if (arch) {
    const layerById = new Map();
    const layers = arch.dddLayers || {};
    for (const layerKey of ["primaryAdapters", "application", "domain", "secondaryAdapters"]) {
      const items = Array.isArray(layers[layerKey]) ? layers[layerKey] : [];
      items.forEach((it) => {
        if (it && (it.id || it.name)) layerById.set(it.id || it.name, layerKey);
      });
    }

    const extById = new Map();
    const extIn = new Map();
    const extOut = new Map();
    const externals = Array.isArray(arch.externalTouchpoints) ? arch.externalTouchpoints : [];
    externals.forEach((e) => {
      const id = e && (e.id || e.name);
      if (!id) return;
      const dir = String(e.direction || "downstream").toLowerCase();
      extById.set(id, dir);
      extIn.set(id, []);
      extOut.set(id, []);
    });

    const edges = Array.isArray(arch.edges) ? arch.edges : [];
    edges.forEach((edge, idx) => {
      if (!edge || !edge.from || !edge.to) return;
      const fromLayer = layerById.get(edge.from);
      const toLayer = layerById.get(edge.to);
      const fromIsExt = extById.has(edge.from);
      const toIsExt = extById.has(edge.to);

      if ((fromLayer === "domain" || fromLayer === "application") && toIsExt) {
        warnings.push(
          `edges[${idx}]: ${fromLayer} node "${edge.from}" links directly to external touchpoint "${edge.to}" (should route via a secondaryAdapter unless the codebase genuinely couples them)`
        );
      }
      if (fromIsExt && (toLayer === "domain" || toLayer === "application")) {
        warnings.push(
          `edges[${idx}]: external touchpoint "${edge.from}" links directly to ${toLayer} node "${edge.to}" (should enter through a primaryAdapter)`
        );
      }
      if (toIsExt) extIn.get(edge.to).push(edge);
      if (fromIsExt) extOut.get(edge.from).push(edge);
    });

    extById.forEach((dir, id) => {
      const ins = extIn.get(id);
      const outs = extOut.get(id);
      if (dir === "upstream" && ins.length > 0 && outs.length === 0) {
        warnings.push(
          `externalTouchpoints "${id}" has direction="upstream" but only incoming edge(s); should it be direction="downstream"?`
        );
      } else if (dir !== "upstream" && outs.length > 0 && ins.length === 0) {
        warnings.push(
          `externalTouchpoints "${id}" has direction="${dir}" but only outgoing edge(s); should it be direction="upstream"?`
        );
      }
    });
  }

  // 2. Local artifact paths exist on disk
  const artifacts = Array.isArray(parsed.artifacts) ? parsed.artifacts : [];
  artifacts.forEach((a, idx) => {
    if (!a || !a.path || /^https?:\/\//i.test(a.path)) return;
    const resolved = path.resolve(baseDir, a.path);
    if (!fs.existsSync(resolved)) {
      warnings.push(`artifacts[${idx}]: "${a.path}" not found at ${resolved}`);
    }
  });

  // 3. Phase checkbox counts (internal sanity + sibling plan Markdown comparison)
  const slices = Array.isArray(parsed.slices) ? parsed.slices : [];
  let jsonDone = 0;
  let jsonTotal = 0;
  slices.forEach((sl) => {
    const phases = Array.isArray(sl && sl.phases) ? sl.phases : [];
    phases.forEach((ph) => {
      const total = Number(ph && ph.tasksTotal) || 0;
      const done = Number(ph && ph.tasksDone) || 0;
      const status = String((ph && ph.status) || "").toLowerCase();
      jsonTotal += total;
      jsonDone += done;
      if (done > total) {
        warnings.push(`slice "${sl.id}" phase "${ph.name}": tasksDone (${done}) > tasksTotal (${total})`);
      } else if (status === "done" && total > 0 && done < total) {
        warnings.push(`slice "${sl.id}" phase "${ph.name}": status="done" but tasksDone (${done}) < tasksTotal (${total})`);
      } else if (status === "todo" && done > 0) {
        warnings.push(`slice "${sl.id}" phase "${ph.name}": status="todo" but tasksDone is ${done}`);
      }
    });
  });

  if (fs.existsSync(baseDir)) {
    const planFiles = fs
      .readdirSync(baseDir)
      .filter((name) => /^(implementation-plan|parallel-change-plan|ratchet-plan)(-s\d+)?\.md$/i.test(name))
      .sort();
    if (planFiles.length) {
      let mdDone = 0;
      let mdTotal = 0;
      planFiles.forEach((name) => {
        const counts = countPlanPhaseCheckboxes(path.join(baseDir, name));
        mdDone += counts.done;
        mdTotal += counts.total;
      });
      if (mdTotal > 0 && (jsonTotal !== mdTotal || jsonDone !== mdDone)) {
        warnings.push(
          `phase checkbox drift: status.json reports ${jsonDone}/${jsonTotal} tasks done, but sibling plan(s) (${planFiles.join(", ")}) have ${mdDone}/${mdTotal} [x]/[ ] checkboxes under ### Phase headings`
        );
      }
    }
  }

  warnings.forEach((msg) => console.warn(`[status-board] Warning: ${msg}`));
}

const MAX_EMBED_BYTES = 512 * 1024;

function embedReferencedMarkdown(parsed, dataPath) {
  const baseDir = path.dirname(dataPath);
  const candidates = [];

  const artifacts = Array.isArray(parsed.artifacts) ? parsed.artifacts : [];
  artifacts.forEach((a) => {
    if (a && typeof a.path === "string" && a.path.trim()) candidates.push(a.path.trim());
  });

  const steps = parsed.stage && Array.isArray(parsed.stage.steps) ? parsed.stage.steps : [];
  steps.forEach((s) => {
    if (s && typeof s.artifact === "string" && s.artifact.trim()) candidates.push(s.artifact.trim());
  });

  const embedded = {};
  candidates.forEach((rawPath) => {
    if (/^https?:\/\//i.test(rawPath)) return;
    const cleanRel = rawPath.split("#")[0].split("?")[0];
    if (!/\.md$/i.test(cleanRel)) return;
    const resolved = path.resolve(baseDir, cleanRel);
    if (!fs.existsSync(resolved)) return;
    let stat;
    try {
      stat = fs.statSync(resolved);
    } catch {
      return;
    }
    if (!stat.isFile() || stat.size > MAX_EMBED_BYTES) return;
    const normPath = path.relative(baseDir, resolved).split(path.sep).join("/");
    if (embedded[normPath]) return;
    const content = fs.readFileSync(resolved, "utf8");
    const h1 = content.match(/^#\s+(.+)$/m);
    const title = h1 ? h1[1].trim() : path.basename(resolved, ".md");
    embedded[normPath] = { path: rawPath, normPath, title, content };
  });

  return embedded;
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log([
    "Usage:",
    "  Level 1 (single change):",
    "    node render-board.mjs --data <path/to/status.json> [--out <path/to/status.html>] [--no-embed-docs]",
    "  Level 2 (portfolio board):",
    "    node render-board.mjs --mode portfolio --working-on <path/to/working-on> [--out <path/to/board.html>] [--project \"Name\"] [--deferred <path/to/deferred/README.md>]"
  ].join("\n"));
  process.exit(0);
}

if (args.mode === "portfolio") {
  let payload;
  let outPath;

  if (args.data) {
    const dataPath = path.resolve(args.data);
    if (!fs.existsSync(dataPath)) fail(`Portfolio data file not found: ${dataPath}`);
    try {
      payload = JSON.parse(fs.readFileSync(dataPath, "utf8"));
    } catch (err) {
      fail(`Invalid JSON in ${dataPath}: ${err.message}`);
    }
    if (!payload.generatedAt) payload.generatedAt = new Date().toISOString();
    outPath = path.resolve(args.out || path.join(path.dirname(dataPath), "board.html"));
  } else {
    if (!args.workingOn) fail("Portfolio mode requires --working-on <path/to/working-on> (or --data <portfolio.json>)");
    const workingOnDir = path.resolve(args.workingOn);
    if (!fs.existsSync(workingOnDir)) fail(`working-on directory not found: ${workingOnDir}`);

    const active = scanBucket(workingOnDir, "active");
    const grace = scanBucket(workingOnDir, "grace-period");
    const defaultDeferred = path.resolve(workingOnDir, "../../deferred/README.md");
    const deferredPath = args.deferred ? path.resolve(args.deferred) : defaultDeferred;
    const deferred = parseDeferredReadme(deferredPath);

    payload = {
      schemaVersion: "1.0.0",
      projectName: args.project || "SDLC Delivery Portfolio",
      generatedAt: new Date().toISOString(),
      initiatives: [...active, ...grace],
      deferred
    };
    outPath = path.resolve(args.out || path.join(workingOnDir, "board.html"));
  }

  const templatePath = path.resolve(args.template || PORTFOLIO_TEMPLATE);
  renderTemplate(templatePath, payload, outPath);
  console.log(
    `[status-board] Rendered portfolio ${outPath} (${(payload.initiatives || []).length} initiatives, ${(payload.deferred || []).length} deferred)`
  );
  process.exit(0);
}

// Default: Level 1 single-change mode
if (!args.data) {
  fail("Missing --data <path/to/status.json>. Run with --help for usage.");
}

const dataPath = path.resolve(args.data);
const templatePath = path.resolve(args.template || CHANGE_TEMPLATE);
const outPath = path.resolve(args.out || path.join(path.dirname(dataPath), "status.html"));

if (!fs.existsSync(dataPath)) fail(`Data file not found: ${dataPath}`);

let parsed;
try {
  parsed = JSON.parse(fs.readFileSync(dataPath, "utf8"));
} catch (err) {
  fail(`Invalid JSON in ${dataPath}: ${err.message}`);
}

validateStatusPayload(parsed, dataPath);
lintStatusPayload(parsed, dataPath);

if (!parsed.generatedAt) {
  parsed.generatedAt = new Date().toISOString();
}

const renderPayload = { ...parsed };
let embeddedCount = 0;
if (args.embedDocs) {
  const embeddedDocs = embedReferencedMarkdown(parsed, dataPath);
  embeddedCount = Object.keys(embeddedDocs).length;
  if (embeddedCount > 0) {
    renderPayload._embeddedDocs = embeddedDocs;
  }
}

renderTemplate(templatePath, renderPayload, outPath);
console.log(
  `[status-board] Rendered ${outPath} from ${dataPath}${embeddedCount > 0 ? ` (${embeddedCount} embedded docs)` : ""}`
);
