---
"sdlc-skills": minor
---

Add `/inception-board` discovery skill (`skills/discovery/inception-board/`) generating a self-contained visual HTML board (`inception.html`) from `docs/inception/` Markdown artifacts via structured `inception.json` and a zero-dependency Node renderer (`scripts/render-inception.mjs`):

- Covers all 8 Lean Inception steps with an interactive 8-phase progress bar, neutral Light/Dark editorial theme, and tabbed navigation: **Vision & Boundaries** (Elevator Pitch + 2×2 `IS / IS NOT / DOES / DOES NOT` matrix + visual Trade-off Sliders), **Personas & Empathy Maps**, **User Journeys** (horizontal step flow with Pain/Opportunity callouts and Persona filter), **Features & Sequencer Waves** (`Wave 1 · MVP`, `Wave 2`, `Wave 3` with search and Persona filter), **MVP Canvas** (7-block grid), and full-document **Print / PDF** export.
- Includes deterministic payload & `personaId` cross-reference validation in `render-inception.mjs`.
- Registered `/inception-board` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.
