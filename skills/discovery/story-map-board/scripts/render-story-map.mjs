#!/usr/bin/env node
/**
 * Zero-dependency renderer for SDLC User Story Mapping Visual Board.
 *
 * Usage:
 *   node render-story-map.mjs --data <path/to/story-map.json> [--out <path/to/story-map.html>] [--template <path/to/template.html>]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_TEMPLATE = path.resolve(__dirname, "../templates/story-map-board.html");
const PLACEHOLDER = "/*__SDLC_STORY_MAP_DATA__*/{}";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--data" || token === "-d") args.data = argv[++i];
    else if (token === "--out" || token === "-o") args.out = argv[++i];
    else if (token === "--template" || token === "-t") args.template = argv[++i];
    else if (token === "--help" || token === "-h") args.help = true;
  }
  return args;
}

function fail(message) {
  console.error(`[story-map-board] Error: ${message}`);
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

function validateStoryMapPayload(parsed, dataPath) {
  for (const key of ["project", "phases", "backbone", "releases", "stories"]) {
    if (!(key in parsed)) {
      fail(`Missing required top-level key "${key}" in ${dataPath}`);
    }
  }

  const stepIds = new Set();
  (parsed.backbone || []).forEach((act) => {
    (act.steps || []).forEach((st) => { if (st.id) stepIds.add(st.id); });
  });
  const releaseIds = new Set((parsed.releases || []).map((r) => r.id).filter(Boolean));

  const broken = [];
  (parsed.stories || []).forEach((s, idx) => {
    if (s.stepId && stepIds.size > 0 && !stepIds.has(s.stepId)) {
      broken.push(`stories[${idx}] (${s.id || "?"}): stepId="${s.stepId}" not found in backbone[].steps[]`);
    }
    if (s.releaseId && releaseIds.size > 0 && !releaseIds.has(s.releaseId)) {
      broken.push(`stories[${idx}] (${s.id || "?"}): releaseId="${s.releaseId}" not found in releases[]`);
    }
  });

  if (broken.length) {
    fail(
      `Invalid story references in ${dataPath}:\n  - ${broken.join("\n  - ")}\n  Known steps: ${Array.from(stepIds).join(", ")}\n  Known releases: ${Array.from(releaseIds).join(", ")}`
    );
  }
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log([
    "Usage:",
    "  node render-story-map.mjs --data <path/to/story-map.json> [--out <path/to/story-map.html>] [--template <path/to/template.html>]"
  ].join("\n"));
  process.exit(0);
}

if (!args.data) {
  fail("Missing --data <path/to/story-map.json>. Run with --help for usage.");
}

const dataPath = path.resolve(args.data);
const templatePath = path.resolve(args.template || DEFAULT_TEMPLATE);
const outPath = path.resolve(args.out || path.join(path.dirname(dataPath), "story-map.html"));

if (!fs.existsSync(dataPath)) fail(`Data file not found: ${dataPath}`);
if (!fs.existsSync(templatePath)) fail(`Template file not found: ${templatePath}`);

let parsed;
try {
  parsed = JSON.parse(fs.readFileSync(dataPath, "utf8"));
} catch (err) {
  fail(`Invalid JSON in ${dataPath}: ${err.message}`);
}

validateStoryMapPayload(parsed, dataPath);

if (!parsed.generatedAt) {
  parsed.generatedAt = new Date().toISOString();
}

const templateHtml = fs.readFileSync(templatePath, "utf8");
if (!templateHtml.includes(PLACEHOLDER)) {
  fail(`Template ${templatePath} does not contain required placeholder "${PLACEHOLDER}"`);
}

const renderedHtml = templateHtml.replace(PLACEHOLDER, escapeForScriptTag(parsed));
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, renderedHtml, "utf8");

const totalSteps = (parsed.backbone || []).reduce((acc, a) => acc + (a.steps ? a.steps.length : 0), 0);
console.log(
  `[story-map-board] Rendered ${outPath} (${(parsed.backbone || []).length} activities, ${totalSteps} steps, ${(parsed.releases || []).length} releases, ${(parsed.stories || []).length} stories)`
);
