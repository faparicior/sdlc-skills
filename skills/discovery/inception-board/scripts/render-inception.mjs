#!/usr/bin/env node
/**
 * Zero-dependency renderer for SDLC Lean Inception Visual Board.
 *
 * Usage:
 *   node render-inception.mjs --data <path/to/inception.json> [--out <path/to/inception.html>] [--template <path/to/template.html>]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_TEMPLATE = path.resolve(__dirname, "../templates/inception-board.html");
const PLACEHOLDER = "/*__SDLC_INCEPTION_DATA__*/{}";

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
  console.error(`[inception-board] Error: ${message}`);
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

function validateInceptionPayload(parsed, dataPath) {
  for (const key of ["project", "phases"]) {
    if (!(key in parsed)) {
      fail(`Missing required top-level key "${key}" in ${dataPath}`);
    }
  }
  if (!Array.isArray(parsed.phases) || parsed.phases.length === 0) {
    fail(`"phases" must be a non-empty array in ${dataPath}`);
  }

  const personaIds = new Set((parsed.personas || []).map((p) => p.id).filter(Boolean));
  const warnings = [];

  (parsed.journeys || []).forEach((j, idx) => {
    if (j.personaId && personaIds.size > 0 && !personaIds.has(j.personaId)) {
      warnings.push(`journeys[${idx}].personaId="${j.personaId}" not found in personas[]`);
    }
  });

  const waves = (parsed.sequencer && Array.isArray(parsed.sequencer.waves)) ? parsed.sequencer.waves : [];
  waves.forEach((w, wi) => {
    (w.features || []).forEach((f, fi) => {
      if (f.personaId && personaIds.size > 0 && !personaIds.has(f.personaId)) {
        warnings.push(`sequencer.waves[${wi}].features[${fi}].personaId="${f.personaId}" not found in personas[]`);
      }
    });
  });

  if (warnings.length) {
    console.warn(`[inception-board] Warning (${dataPath}):\n  - ${warnings.join("\n  - ")}`);
  }
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log([
    "Usage:",
    "  node render-inception.mjs --data <path/to/inception.json> [--out <path/to/inception.html>] [--template <path/to/template.html>]"
  ].join("\n"));
  process.exit(0);
}

if (!args.data) {
  fail("Missing --data <path/to/inception.json>. Run with --help for usage.");
}

const dataPath = path.resolve(args.data);
const templatePath = path.resolve(args.template || DEFAULT_TEMPLATE);
const outPath = path.resolve(args.out || path.join(path.dirname(dataPath), "inception.html"));

if (!fs.existsSync(dataPath)) fail(`Data file not found: ${dataPath}`);
if (!fs.existsSync(templatePath)) fail(`Template file not found: ${templatePath}`);

let parsed;
try {
  parsed = JSON.parse(fs.readFileSync(dataPath, "utf8"));
} catch (err) {
  fail(`Invalid JSON in ${dataPath}: ${err.message}`);
}

validateInceptionPayload(parsed, dataPath);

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

const donePhases = parsed.phases.filter((p) => String(p.state).toLowerCase() === "done").length;
console.log(
  `[inception-board] Rendered ${outPath} (${donePhases}/${parsed.phases.length} phases done, ${(parsed.personas || []).length} personas, ${(parsed.journeys || []).length} journeys)`
);
