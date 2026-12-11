#!/usr/bin/env node
/**
 * Zero-dependency deterministic Markdown -> HTML Domain Map generator.
 * Compiles docs/product/bounded-contexts/ directly into an interactive domain-map.html
 * with ZERO intermediate LLM-maintained JSON and ZERO drift.
 *
 * Usage:
 *   node render-domain-map.mjs --docs <path/to/bounded-contexts> [--out <path/to/domain-map.html>] [--project "Project Name"]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_TEMPLATE = path.resolve(__dirname, "../templates/domain-map.html");
const PLACEHOLDER = "/*__SDLC_DOMAIN_MAP_DATA__*/{}";

const KIND_MAP = {
  flows: "flow",
  entities: "entity",
  "value-objects": "value-object",
  "domain-services": "domain-service",
  "business-rules": "business-rule",
  invariants: "invariant",
  events: "event"
};

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--docs" || token === "-d") args.docs = argv[++i];
    else if (token === "--out" || token === "-o") args.out = argv[++i];
    else if (token === "--project" || token === "-p") args.project = argv[++i];
    else if (token === "--template" || token === "-t") args.template = argv[++i];
    else if (token === "--help" || token === "-h") args.help = true;
  }
  return args;
}

function fail(message) {
  console.error(`[domain-map] Error: ${message}`);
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

function humanizeSlug(slug) {
  return slug
    .replace(/\.md$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function extractTitle(content, filename) {
  const m = content.match(/^#\s+(.+)$/m);
  if (m) return m[1].replace(/[*_`]/g, "").trim();
  return humanizeSlug(filename);
}

function extractSummary(content) {
  const lines = content.split(/\r?\n/);
  let inCode = false;
  let inComment = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) { inCode = !inCode; continue; }
    if (inCode) continue;
    if (line.startsWith("<!--")) { if (!line.includes("-->")) inComment = true; continue; }
    if (inComment) { if (line.includes("-->")) inComment = false; continue; }
    if (!line || line.startsWith("#") || line.startsWith("|") || line.startsWith("---") || line.startsWith("*") || line.startsWith("-")) continue;
    const cleaned = line
      .replace(/^>\s*/, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`]/g, "")
      .trim();
    if (cleaned.length > 15) {
      return cleaned.length > 180 ? cleaned.slice(0, 177) + "..." : cleaned;
    }
  }
  return "";
}

function extractCodeId(filename, kind) {
  const base = filename.replace(/\.md$/i, "");
  const brInv = base.match(/^(BR-\d+|INV-(?:RAW-)?\d+)/i);
  if (brInv) return brInv[1].toUpperCase();
  if (kind === "flow") {
    const fm = base.match(/^(flow-\d+|journey-\d+)/i);
    if (fm) return fm[1].toUpperCase();
  }
  return null;
}

function extractEnforcementHealth(content, kind) {
  if (kind !== "business-rule" && kind !== "invariant") return null;
  const verified = (content.match(/✅\s*Verified/gi) || []).length;
  const unverified = (content.match(/⚠️\s*Unverified/gi) || []).length;
  const planned = (content.match(/⏳\s*Planned/gi) || []).length;
  if (verified === 0 && unverified === 0 && planned === 0) return { status: "unknown", verified: 0, unverified: 0, planned: 0 };
  if (unverified > 0) return { status: "unverified", verified, unverified, planned };
  if (verified > 0) return { status: "verified", verified, unverified, planned };
  return { status: "planned", verified, unverified, planned };
}

function extractMermaidBlocks(content) {
  const lines = content.split(/\r?\n/);
  const blocks = [];
  let lastHeading = "Diagram";
  let inMermaid = false;
  let buf = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!inMermaid && /^#{1,4}\s+/.test(trimmed)) {
      lastHeading = trimmed.replace(/^#{1,4}\s+/, "").replace(/[*_`]/g, "").trim();
      continue;
    }
    if (!inMermaid && /^```mermaid\s*$/i.test(trimmed)) {
      inMermaid = true;
      buf = [];
      continue;
    }
    if (inMermaid && trimmed.startsWith("```")) {
      const code = buf.join("\n").trim();
      if (code) {
        const firstLine = (code.split(/\r?\n/)[0] || "").trim();
        let kind = "diagram";
        if (/^stateDiagram/i.test(firstLine)) kind = "state";
        else if (/^sequenceDiagram/i.test(firstLine)) kind = "sequence";
        else if (/^(flowchart|graph)/i.test(firstLine)) kind = "flowchart";
        blocks.push({ title: lastHeading, kind, code });
      }
      inMermaid = false;
      buf = [];
      continue;
    }
    if (inMermaid) buf.push(raw);
  }
  return blocks;
}

function extractPrimaryActors(content, kind) {
  if (kind !== "flow") return [];
  const actors = new Set();
  const lines = content.split(/\r?\n/);
  let inCode = false;
  for (const raw of lines) {
    if (raw.trim().startsWith("```")) { inCode = !inCode; continue; }
    if (inCode) continue;
    const m = raw.match(/^\s*[-*]?\s*\*?\*?(?:As\s+a|Primary\s+Actor|Actor|Persona|Actors)\s*:?\*?\*?\s*:?\s*(.+)$/i);
    if (!m) continue;
    const val = m[1]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`]/g, "")
      .trim();
    if (!val || /^\[.+\]$/.test(val)) continue;
    val.split(/,|\/|&|\band\b/i).forEach((part) => {
      const clean = part.trim();
      if (clean && clean.length < 60) actors.add(clean);
    });
  }
  return Array.from(actors);
}

function extractInlineEvents(content) {
  // Capture Domain Events under a heading mentioning "Event" (e.g., ## Domain Events / ### Events Emitted)
  const lines = content.split(/\r?\n/);
  const events = new Set();
  let inEventSection = false;
  let inCode = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) { inCode = !inCode; continue; }
    if (inCode) continue;
    if (/^#{2,4}\s+/.test(line)) {
      inEventSection = /event|notification/i.test(line);
      continue;
    }
    if (!inEventSection) continue;
    const matches = line.matchAll(/`([A-Z][A-Za-z0-9]+(?:Event|Created|Updated|Deleted|Upgraded|Downgraded|Confirmed|Rejected|Submitted|Published|Failed|Paid|Sent|Locked|Notified))`/g);
    for (const m of matches) {
      events.add(m[1]);
    }
  }
  return Array.from(events);
}

function extractMarkdownLinks(content) {
  const links = [];
  const lines = content.split(/\r?\n/);
  let inCode = false;
  for (const raw of lines) {
    if (raw.trim().startsWith("```")) { inCode = !inCode; continue; }
    if (inCode) continue;
    const re = /\[([^\]]+)\]\(([^)]+)\)/g;
    let m;
    while ((m = re.exec(raw)) !== null) {
      const target = m[2].split("#")[0].trim();
      if (!target || /^(https?:|mailto:|#)/i.test(target)) continue;
      if (!/\.md$/i.test(target)) continue;
      links.push({ label: m[1].trim(), target });
    }
  }
  return links;
}

function walkBoundedContexts(docsDir) {
  const nodes = [];
  const nodeById = new Map();
  const contexts = new Set();

  const ctxEntries = fs.readdirSync(docsDir, { withFileTypes: true });
  for (const ctxEntry of ctxEntries) {
    if (!ctxEntry.isDirectory()) continue;
    const ctxName = ctxEntry.name;
    if (ctxName.startsWith(".")) continue;
    contexts.add(ctxName);

    const ctxPath = path.join(docsDir, ctxName);
    const subEntries = fs.readdirSync(ctxPath, { withFileTypes: true });

    for (const subEntry of subEntries) {
      if (!subEntry.isDirectory()) continue;
      const kind = KIND_MAP[subEntry.name];
      if (!kind) continue;

      const subPath = path.join(ctxPath, subEntry.name);
      const files = fs.readdirSync(subPath, { withFileTypes: true });
      for (const file of files) {
        if (!file.isFile() || !/\.md$/i.test(file.name)) continue;
        if (/^readme\.md$/i.test(file.name)) continue;

        const absPath = path.join(subPath, file.name);
        const relId = path.relative(docsDir, absPath).split(path.sep).join("/");
        const content = fs.readFileSync(absPath, "utf8");

        const node = {
          id: relId,
          code: extractCodeId(file.name, kind),
          context: ctxName,
          kind,
          title: extractTitle(content, file.name),
          summary: extractSummary(content),
          filePath: relId,
          enforcement: extractEnforcementHealth(content, kind),
          diagrams: extractMermaidBlocks(content),
          rawLinks: extractMarkdownLinks(content),
          inlineEvents: extractInlineEvents(content),
          inlineActors: extractPrimaryActors(content, kind),
          brokenLinks: []
        };
        nodes.push(node);
        nodeById.set(relId, node);
      }
    }
  }

  // Create virtual event nodes for inline Domain Events if no dedicated events/*.md file exists
  const existingEventTitles = new Map();
  nodes.filter((n) => n.kind === "event").forEach((n) => {
    existingEventTitles.set(`${n.context}:${n.title.toLowerCase()}`, n.id);
  });

  const edgesMap = new Map();
  const addEdge = (from, to, type) => {
    if (from === to) return;
    const key = `${from}=>${to}`;
    if (!edgesMap.has(key)) {
      edgesMap.set(key, { from, to, type, bidirectional: false });
    }
  };

  for (const node of [...nodes]) {
    const absFrom = path.join(docsDir, node.id);
    const linkedPersonaNames = new Set();

    for (const lk of node.rawLinks) {
      const resolvedAbs = path.resolve(path.dirname(absFrom), lk.target);
      const targetRel = path.relative(docsDir, resolvedAbs).split(path.sep).join("/");
      if (nodeById.has(targetRel)) {
        addEdge(node.id, targetRel, "link");
      } else if (fs.existsSync(resolvedAbs) && /3-personas|personas/i.test(resolvedAbs)) {
        const pContent = fs.readFileSync(resolvedAbs, "utf8");
        const pTitle = extractTitle(pContent, path.basename(resolvedAbs));
        const pId = `personas/${path.basename(resolvedAbs)}`;
        if (!nodeById.has(pId)) {
          const pNode = {
            id: pId,
            code: "PERSONA",
            context: node.context,
            kind: "persona",
            title: pTitle,
            summary: extractSummary(pContent),
            filePath: path.relative(path.dirname(docsDir), resolvedAbs).split(path.sep).join("/"),
            enforcement: null,
            diagrams: [],
            brokenLinks: []
          };
          nodes.push(pNode);
          nodeById.set(pId, pNode);
        }
        linkedPersonaNames.add(pTitle.toLowerCase());
        addEdge(pId, node.id, "triggers");
      } else if (!fs.existsSync(resolvedAbs)) {
        node.brokenLinks.push({ label: lk.label, target: lk.target });
      }
    }

    for (const actorName of (node.inlineActors || [])) {
      if (linkedPersonaNames.has(actorName.toLowerCase())) continue;
      const slug = actorName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const pId = `personas/${slug}`;
      if (!nodeById.has(pId)) {
        const pNode = {
          id: pId,
          code: "PERSONA",
          context: node.context,
          kind: "persona",
          title: actorName,
          summary: `Actor triggering flows in ${node.context}`,
          filePath: node.filePath,
          enforcement: null,
          diagrams: [],
          brokenLinks: [],
          virtual: true
        };
        nodes.push(pNode);
        nodeById.set(pId, pNode);
      }
      addEdge(pId, node.id, "triggers");
    }

    for (const evName of node.inlineEvents) {
      const existingId = existingEventTitles.get(`${node.context}:${evName.toLowerCase()}`);
      if (existingId) {
        addEdge(node.id, existingId, "emits");
      } else {
        const evId = `${node.context}/events/${evName}`;
        if (!nodeById.has(evId)) {
          const evNode = {
            id: evId,
            code: "EVENT",
            context: node.context,
            kind: "event",
            title: evName,
            summary: `Domain Event emitted in ${node.context} context`,
            filePath: node.filePath,
            enforcement: null,
            brokenLinks: [],
            virtual: true
          };
          nodes.push(evNode);
          nodeById.set(evId, evNode);
        }
        addEdge(node.id, evId, "emits");
      }
    }
  }

  // Compute reciprocity on real document-to-document links
  const edges = Array.from(edgesMap.values());
  for (const e of edges) {
    if (e.type === "emits" || e.type === "triggers") {
      e.bidirectional = true; // Actor -> Flow and Entity -> Event are directional signals
    } else if (edgesMap.has(`${e.to}=>${e.from}`)) {
      e.bidirectional = true;
    }
  }

  // Strip raw parsing fields before serializing
  const cleanNodes = nodes.map(({ rawLinks, inlineEvents, inlineActors, ...rest }) => rest);

  return {
    contexts: Array.from(contexts).sort(),
    nodes: cleanNodes,
    edges
  };
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log([
    "Usage:",
    "  node render-domain-map.mjs --docs <path/to/bounded-contexts> [--out <path/to/domain-map.html>] [--project \"Name\"]"
  ].join("\n"));
  process.exit(0);
}

if (!args.docs) {
  fail("Missing --docs <path/to/bounded-contexts>. Run with --help for usage.");
}

const docsDir = path.resolve(args.docs);
if (!fs.existsSync(docsDir)) fail(`Bounded contexts directory not found: ${docsDir}`);

const templatePath = path.resolve(args.template || DEFAULT_TEMPLATE);
if (!fs.existsSync(templatePath)) fail(`Template file not found: ${templatePath}`);

const outPath = path.resolve(args.out || path.join(path.dirname(docsDir), "domain-map.html"));

const graph = walkBoundedContexts(docsDir);
const payload = {
  schemaVersion: "1.0.0",
  projectName: args.project || "Living Domain Map",
  sourceDir: path.basename(docsDir),
  generatedAt: new Date().toISOString(),
  ...graph
};

const templateHtml = fs.readFileSync(templatePath, "utf8");
if (!templateHtml.includes(PLACEHOLDER)) {
  fail(`Template ${templatePath} does not contain required placeholder "${PLACEHOLDER}"`);
}

const renderedHtml = templateHtml.replace(PLACEHOLDER, escapeForScriptTag(payload));
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, renderedHtml, "utf8");

const oneWay = payload.edges.filter((e) => !e.bidirectional).length;
const broken = payload.nodes.reduce((acc, n) => acc + (n.brokenLinks ? n.brokenLinks.length : 0), 0);
console.log(
  `[domain-map] Rendered ${outPath} (${payload.contexts.length} contexts, ${payload.nodes.length} nodes, ${payload.edges.length} edges, ${oneWay} one-way, ${broken} broken links)`
);
