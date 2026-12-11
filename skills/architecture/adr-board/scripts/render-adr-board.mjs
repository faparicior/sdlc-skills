#!/usr/bin/env node
/**
 * Zero-dependency deterministic Markdown -> HTML ADR Board generator.
 * Compiles docs/adr/ directly into an interactive adr-board.html
 * with ZERO intermediate JSON and ZERO drift.
 *
 * Usage:
 *   node render-adr-board.mjs --docs <path/to/docs/adr> [--out <path/to/adr-board.html>] [--project "Project Name"]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_TEMPLATE = path.resolve(__dirname, "../templates/adr-board.html");
const PLACEHOLDER = "/*__SDLC_ADR_BOARD_DATA__*/{}";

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
  console.error(`[adr-board] Error: ${message}`);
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

function extractAdrId(filename) {
  const m = filename.match(/^(?:ADR[-_]?)?(\d{3,4})(?:-(\d{2}))?(?=[-_\s.]|$)/i);
  if (!m) return null;
  const majorNum = parseInt(m[1], 10);
  const majorStr = String(majorNum).padStart(m[1].length >= 4 ? 4 : 3, "0");
  const minorNum = m[2] !== undefined ? parseInt(m[2], 10) : -1;
  const id = m[2] !== undefined ? `ADR-${majorStr}-${m[2]}` : `ADR-${majorStr}`;
  const baseKey = `ADR-${majorNum}`;
  const fullKey = m[2] !== undefined ? `ADR-${majorNum}-${minorNum}` : baseKey;
  return {
    id,
    majorNum,
    minorNum,
    sortKey: majorNum * 100 + (minorNum >= 0 ? minorNum : 0),
    baseKey,
    fullKey
  };
}

const ACRONYMS = {
  nextjs: "Next.js",
  typescript: "TypeScript",
  javascript: "JavaScript",
  github: "GitHub",
  css: "CSS",
  ui: "UI",
  ux: "UX",
  ddd: "DDD",
  cqrs: "CQRS",
  api: "API",
  restful: "RESTful",
  orm: "ORM",
  di: "DI",
  sql: "SQL",
  postgresql: "PostgreSQL",
  shadcn: "shadcn/ui",
  archunit: "ArchUnit",
  ts: "ts",
  ci: "CI",
  cd: "CD"
};

function extractTitle(content, filename) {
  const m = content.match(/^#\s+(.+)$/m);
  let raw = m
    ? m[1].replace(/^(?:ADR[-_]?)?\d{3,4}(?:-\d{2})?\s*[:–—-]\s*/i, "").replace(/[*_`]/g, "").trim()
    : filename.replace(/\.md$/i, "").replace(/^(?:ADR[-_]?)?\d{3,4}(?:-\d{2})?[-_]/i, "");
  if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(raw)) {
    raw = raw
      .replace(/\bci-cd\b/g, "CI/CD")
      .replace(/\bshadcn-ui\b/g, "shadcn/ui")
      .replace(/\bts-archunit\b/g, "ts-archunit")
      .split("-")
      .map((w, idx) => {
        if (w.includes("/") || w === "ts-archunit") return w;
        const lower = w.toLowerCase();
        if (ACRONYMS[lower]) return ACRONYMS[lower];
        if (idx > 0 && ["as", "for", "and", "of", "in", "to", "with", "the", "a", "an"].includes(lower)) return lower;
        return w[0].toUpperCase() + w.slice(1);
      })
      .join(" ");
  }
  return raw;
}

function extractMetaField(content, names) {
  const pattern = names.join("|");
  const re = new RegExp(`^\\s*[-*]?\\s*\\*?\\*?(?:${pattern})\\s*:?\\*?\\*?\\s*:?\\s*(.+)$`, "im");
  const m = content.match(re);
  if (!m) return "";
  return m[1].trim();
}

function normalizeStatus(raw) {
  const s = String(raw || "").replace(/[*_`[\]]/g, "").toLowerCase();
  if (s.includes("superseded")) return "Superseded";
  if (s.includes("deprecated")) return "Deprecated";
  if (s.includes("rejected")) return "Rejected";
  if (s.includes("proposed") || s.includes("draft")) return "Proposed";
  if (s.includes("accepted") || s.includes("approved")) return "Accepted";
  return "Proposed";
}

function extractAdrRefs(text) {
  if (!text) return [];
  const stripped = text.replace(/[*_`]/g, "").trim();
  if (/^n\/?a$/i.test(stripped)) return [];
  const refs = new Set();
  const re = /ADR[-_]?(\d{3,4})(?:-(\d{2}))?/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const majorNum = parseInt(m[1], 10);
    const minorNum = m[2] !== undefined ? parseInt(m[2], 10) : -1;
    refs.add(minorNum >= 0 ? `ADR-${majorNum}-${minorNum}` : `ADR-${majorNum}`);
  }
  return Array.from(refs);
}

function extractFallbackSummary(content) {
  const lines = content.split(/\r?\n/);
  let inSection = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^##\s+(?:Purpose|Context|Decision Outcome)/i.test(line)) { inSection = true; continue; }
    if (inSection && /^##\s+/.test(line)) break;
    if (!inSection || !line || line.startsWith("#") || line.startsWith("|") || line.startsWith("---") || line.startsWith("*") || line.startsWith("-") || line.startsWith(">")) continue;
    const clean = line.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim();
    if (clean.length > 20) return clean.length > 180 ? clean.slice(0, 177) + "..." : clean;
  }
  return "";
}

function extractSummaryTable(content) {
  const out = {};
  const lines = content.split(/\r?\n/);
  let inSummary = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^##\s+Summary/i.test(line)) { inSummary = true; continue; }
    if (inSummary && /^##\s+/.test(line)) break;
    if (!inSummary || !line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.length < 2) continue;
    const key = cells[0].replace(/[*_`]/g, "").toLowerCase();
    const val = cells[1].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
    if (!val || /^:?-+:?$/.test(val)) continue;
    if (key === "decision") out.decision = val;
    else if (key === "why") out.why = val;
    else if (key === "scope") out.scope = val;
    else if (key.includes("expected effect")) out.expectedEffect = val;
    else if (key.includes("enforced by")) out.enforcedBy = val;
    else if (key.includes("trade-off") || key.includes("tradeoff")) out.mainTradeOff = val;
    else if (key.includes("still open")) out.stillOpen = val;
  }
  return out;
}

function extractOptions(content) {
  const options = [];
  const lines = content.split(/\r?\n/);
  let inOptions = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^##\s+Considered Options/i.test(line)) { inOptions = true; continue; }
    if (inOptions && /^##\s+/.test(line)) break;
    if (!inOptions) continue;
    const m = line.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
    if (m) {
      const clean = m[1].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim();
      if (clean) options.push(clean);
    }
  }
  const chosenMatch = content.match(/\*\*Chosen Option:\*\*\s*["“]?([^"”\n]+)["”]?/i);
  const chosenOption = chosenMatch ? chosenMatch[1].replace(/[*_`]/g, "").trim() : "";
  return { chosenOption, consideredOptions: options };
}

function extractDrivers(content) {
  const drivers = [];
  const lines = content.split(/\r?\n/);
  let active = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^\*\*Decision Drivers:?\*\*/i.test(line) || /^###\s+Decision Drivers/i.test(line)) { active = true; continue; }
    if (active && (/^##+/.test(line) || (line && !/^[-*\d]/.test(line)))) {
      if (drivers.length > 0) break;
      continue;
    }
    if (!active) continue;
    const m = line.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
    if (m) drivers.push(m[1].replace(/[*_`]/g, "").trim());
  }
  return drivers.slice(0, 8);
}

function extractJustification(content) {
  const lines = content.split(/\r?\n/);
  let active = false;
  const buf = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (/^\*\*Justification:?\*\*/i.test(line)) {
      const inline = line.replace(/^\*\*Justification:?\*\*\s*/i, "").trim();
      if (inline) buf.push(inline);
      active = true;
      continue;
    }
    if (active && (/^##+/.test(line) || /^---/.test(line))) break;
    if (active && line) {
      buf.push(line.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim());
      if (buf.length >= 6) break;
    }
  }
  return buf;
}

function extractConsequences(content) {
  const res = { positive: [], negative: [], risks: [] };
  const lines = content.split(/\r?\n/);
  let inSection = false;
  let bucket = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^###?\s+Consequences/i.test(line)) { inSection = true; continue; }
    if (inSection && /^##\s+/.test(line)) break;
    if (inSection && /^###\s+(?!Positive|Negative|Risk|Good|Bad)/i.test(line)) break;
    if (!inSection) continue;

    if (/^(?:[-*]\s*)?\*\*Positive:?\*\*/i.test(line) || /^###\s+(?:Positive|Good)/i.test(line)) { bucket = "positive"; continue; }
    if (/^(?:[-*]\s*)?\*\*Negative:?\*\*/i.test(line) || /^###\s+(?:Negative|Bad)/i.test(line)) { bucket = "negative"; continue; }
    if (/^(?:[-*]\s*)?\*\*Risks?:?\*\*/i.test(line) || /^###\s+Risks?/i.test(line)) { bucket = "risks"; continue; }

    if (bucket) {
      const m = line.match(/^[-*]\s+(.+)$/);
      if (m) {
        const clean = m[1].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim();
        if (clean) res[bucket].push(clean);
      }
    }
  }
  return res;
}

function extractAxSection(content) {
  const lines = content.split(/\r?\n/);
  let inAx = false;
  let alignment = "";
  let tax = "";
  const guardrails = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (/^###?\s+.*AI\s*&\s*Agentic/i.test(line)) { inAx = true; continue; }
    if (inAx && /^###?\s+/.test(line)) break;
    if (!inAx) continue;

    const al = line.match(/\*\*LLM Corpus Alignment:?\*\*\s*(.+)$/i);
    if (al) { alignment = al[1].replace(/[*_`]/g, "").trim(); continue; }
    const tx = line.match(/\*\*Supervision\s*&\s*Guardrail Tax:?\*\*\s*(.+)$/i);
    if (tx) { tax = tx[1].replace(/[*_`]/g, "").trim(); continue; }

    if (line.startsWith("|")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (cells.length >= 2 && !cells.every((c) => /^:?-+:?$/.test(c)) && !/expected agent bias/i.test(cells[0])) {
        guardrails.push({
          bias: cells[0].replace(/[*_`]/g, "").trim(),
          guardrail: cells[1].replace(/[*_`]/g, "").trim()
        });
      }
    }
  }
  if (!alignment && !tax && !guardrails.length) return null;
  return { alignment, tax, guardrails };
}

function detectAdrType(content, summary) {
  if (/^###?\s+Measurements/im.test(content) || summary.expectedEffect) return "Problem-Driven";
  return "Structural";
}

function inferCategory(title, summary, chosenOption) {
  const match = (hay) => {
    if (/test|vitest|jest|playwright|archunit|lint|ci\/cd|ci-cd|github actions|docker|k8s|deploy|observability|otel/.test(hay)) return "Quality & Infra";
    if (/postgres|sql|drizzle|prisma|mongo|redis|database|persistence|schema|storage|orm|s3|supabase/.test(hay)) return "Data & Persistence";
    if (/kafka|rabbit|outbox|event|queue|messaging|webhook|pubsub|sqs|resend|email/.test(hay)) return "Messaging & Events";
    if (/auth|jwt|oauth|rbac|security|pii|encryption|secret|sso|magic link|better auth/.test(hay)) return "Security & Auth";
    if (/krakend|gateway|rest|graphql|grpc|http|api|openapi|trpc|zod|validation|contract/.test(hay)) return "API & Gateway";
    if (/ddd|hexagonal|cqrs|monorepo|turborepo|module|bounded context|clean architecture|layer|dependency injection/.test(hay)) return "Architecture & DDD";
    if (/react|next\.js|nextjs|vue|astro|css|ui|frontend|tailwind|shadcn|typescript|design system/.test(hay)) return "Frontend & UI";
    return null;
  };
  return match(`${title} ${chosenOption || ""}`.toLowerCase()) || match(`${summary.scope || ""} ${summary.decision || ""}`.toLowerCase()) || "General";
}

function parseReadmeCategories(readmePath) {
  const map = new Map();
  if (!fs.existsSync(readmePath)) return map;
  const lines = fs.readFileSync(readmePath, "utf8").split(/\r?\n/);
  let currentCat = null;
  for (const raw of lines) {
    const h = raw.match(/^##+\s+(.+)$/);
    if (h) {
      const cleaned = h[1]
        .replace(/[*_`]/g, "")
        .replace(/^[^A-Za-z0-9]+/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .trim();
      if (/^(index|catalog|all adrs|table of contents|how to|status|statistics|summary|recent|evolution|history|timeline|legend|workflow)/i.test(cleaned)) {
        currentCat = null;
      } else {
        currentCat = cleaned;
      }
      continue;
    }
    if (!currentCat) continue;
    for (const ref of extractAdrRefs(raw)) {
      if (!map.has(ref)) map.set(ref, currentCat);
    }
  }
  return map;
}

function parseAdrDirectory(adrDir) {
  const readmeCats = parseReadmeCategories(path.join(adrDir, "README.md"));
  const entries = fs.readdirSync(adrDir, { withFileTypes: true });
  const adrs = [];
  const adrByKey = new Map();

  for (const entry of entries) {
    if (!entry.isFile() || !/\.md$/i.test(entry.name)) continue;
    if (/^(readme|template|structure|adr-workflow)/i.test(entry.name)) continue;
    const idInfo = extractAdrId(entry.name);
    if (!idInfo) continue;

    const absPath = path.join(adrDir, entry.name);
    const content = fs.readFileSync(absPath, "utf8");
    const status = normalizeStatus(extractMetaField(content, ["Status"]));
    const date = extractMetaField(content, ["Date"]).replace(/[*_`[\]]/g, "").trim();
    const makers = extractMetaField(content, ["Decision Makers", "Authors", "Owner"]).replace(/[*_`[\]]/g, "").trim();

    const rawSupersedes = extractMetaField(content, ["Supersedes"]);
    const isRefinesOnly = /^n\/?a\b/i.test(rawSupersedes.replace(/[*_`]/g, "").trim());
    const supersedesKeys = isRefinesOnly ? [] : extractAdrRefs(rawSupersedes);
    const refinedKeys = isRefinesOnly ? extractAdrRefs(rawSupersedes) : [];

    const supersededByKeys = extractAdrRefs(extractMetaField(content, ["Superseded By"]));
    const amendsKeys = [...new Set([...extractAdrRefs(extractMetaField(content, ["Amends"])), ...refinedKeys])];
    const amendedByKeys = extractAdrRefs(extractMetaField(content, ["Amended By"]));

    const title = extractTitle(content, entry.name);
    const summary = extractSummaryTable(content);
    const { chosenOption, consideredOptions } = extractOptions(content);
    const drivers = extractDrivers(content);
    const justification = extractJustification(content);
    const consequences = extractConsequences(content);
    const ax = extractAxSection(content);
    if (!summary.decision) {
      const meaningfulJust = justification.find((j) => j.length > 25 && !j.endsWith(":"));
      const meaningfulDriver = drivers.find((d) => d.length > 20);
      const fb = meaningfulJust || meaningfulDriver || extractFallbackSummary(content);
      if (fb) summary.decision = fb.length > 170 ? fb.slice(0, 167) + "..." : fb;
    }
    const type = detectAdrType(content, summary);
    const category = inferCategory(title, summary, chosenOption);

    const adr = {
      id: idInfo.id,
      sortKey: idInfo.sortKey,
      fullKey: idInfo.fullKey,
      baseKey: idInfo.baseKey,
      minorNum: idInfo.minorNum,
      fileName: entry.name,
      title,
      status,
      date,
      decisionMakers: makers,
      type,
      category,
      summary,
      chosenOption,
      consideredOptions,
      drivers,
      justification,
      consequences,
      ax,
      supersedesKeys,
      supersededByKeys,
      amendsKeys,
      amendedByKeys,
      supersedes: [],
      supersededBy: [],
      amends: [],
      amendedBy: [],
      warnings: []
    };
    adrs.push(adr);
    adrByKey.set(idInfo.fullKey, adr);
    if (idInfo.minorNum <= 0 && !adrByKey.has(idInfo.baseKey)) {
      adrByKey.set(idInfo.baseKey, adr);
    }
  }

  adrs.sort((a, b) => a.sortKey - b.sortKey);

  const resolveKey = (k) => adrByKey.get(k) || adrByKey.get(`${k}-0`) || null;

  // Build directed lineage edges + consistency checks
  // If the same (from, to) pair has both superseded_by and amended_by, keep superseded_by (stronger)
  const edgesByPair = new Map();
  const addEdge = (fromId, toId, relation) => {
    if (fromId === toId) return;
    const pairKey = `${fromId}=>${toId}`;
    const existing = edgesByPair.get(pairKey);
    if (!existing || (existing.relation === "amended_by" && relation === "superseded_by")) {
      edgesByPair.set(pairKey, { from: fromId, to: toId, relation });
    }
  };

  for (const adr of adrs) {
    for (const oldKey of adr.supersedesKeys) {
      const oldAdr = resolveKey(oldKey);
      if (!oldAdr) {
        adr.warnings.push(`Supersedes missing ${oldKey}`);
        continue;
      }
      if (!adr.supersedes.includes(oldAdr.id)) adr.supersedes.push(oldAdr.id);
      addEdge(oldAdr.id, adr.id, "superseded_by");
      if (oldAdr.status === "Accepted") {
        oldAdr.warnings.push(`Marked Accepted, but superseded by ${adr.id}`);
      }
    }
    for (const newKey of adr.supersededByKeys) {
      const newAdr = resolveKey(newKey);
      if (!newAdr) {
        adr.warnings.push(`Superseded By missing ${newKey}`);
        continue;
      }
      if (!adr.supersededBy.includes(newAdr.id)) adr.supersededBy.push(newAdr.id);
      addEdge(adr.id, newAdr.id, "superseded_by");
    }
    for (const targetKey of adr.amendsKeys) {
      const targetAdr = resolveKey(targetKey);
      if (!targetAdr) {
        adr.warnings.push(`Amends missing ${targetKey}`);
        continue;
      }
      if (!adr.amends.includes(targetAdr.id)) adr.amends.push(targetAdr.id);
      addEdge(targetAdr.id, adr.id, "amended_by");
    }
    for (const amendKey of adr.amendedByKeys) {
      const amendAdr = resolveKey(amendKey);
      if (!amendAdr) {
        adr.warnings.push(`Amended By missing ${amendKey}`);
        continue;
      }
      if (!adr.amendedBy.includes(amendAdr.id)) adr.amendedBy.push(amendAdr.id);
      addEdge(adr.id, amendAdr.id, "amended_by");
    }
  }

  const edges = Array.from(edgesByPair.values());
  const cleanAdrs = adrs.map(({ sortKey, fullKey, baseKey, minorNum, supersedesKeys, supersededByKeys, amendsKeys, amendedByKeys, ...rest }) => rest);
  const categories = Array.from(new Set(cleanAdrs.map((a) => a.category))).sort();
  return { adrs: cleanAdrs, edges, categories };
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log([
    "Usage:",
    "  node render-adr-board.mjs --docs <path/to/docs/adr> [--out <path/to/adr-board.html>] [--project \"Name\"]"
  ].join("\n"));
  process.exit(0);
}

if (!args.docs) {
  fail("Missing --docs <path/to/docs/adr>. Run with --help for usage.");
}

const adrDir = path.resolve(args.docs);
if (!fs.existsSync(adrDir)) fail(`ADR directory not found: ${adrDir}`);

const templatePath = path.resolve(args.template || DEFAULT_TEMPLATE);
if (!fs.existsSync(templatePath)) fail(`Template file not found: ${templatePath}`);

const outPath = path.resolve(args.out || path.join(adrDir, "adr-board.html"));

const parsed = parseAdrDirectory(adrDir);
const payload = {
  schemaVersion: "1.0.0",
  projectName: args.project || "Architecture Decision Records",
  generatedAt: new Date().toISOString(),
  ...parsed
};

const templateHtml = fs.readFileSync(templatePath, "utf8");
if (!templateHtml.includes(PLACEHOLDER)) {
  fail(`Template ${templatePath} does not contain required placeholder "${PLACEHOLDER}"`);
}

const renderedHtml = templateHtml.replace(PLACEHOLDER, escapeForScriptTag(payload));
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, renderedHtml, "utf8");

const warnCount = payload.adrs.reduce((acc, a) => acc + a.warnings.length, 0);
console.log(
  `[adr-board] Rendered ${outPath} (${payload.adrs.length} ADRs, ${payload.categories.length} categories, ${payload.edges.length} lineage edges, ${warnCount} warnings)`
);
