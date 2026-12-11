---
"sdlc-skills": minor
---

Add `/story-map-board` discovery skill (`skills/discovery/story-map-board/`) generating an interactive, self-contained 2D User Story Map HTML board (`story-map.html`) from `docs/user-story-mapping/` Markdown artifacts via structured `story-map.json` and a zero-dependency Node renderer (`scripts/render-story-map.mjs`):

- Covers all 6 Jeff Patton User Story Mapping steps with a neutral Light/Dark editorial theme, 6-step clickable progress bar, and tabbed navigation: **2D Story Map Grid** (Activities × User Steps × Release Slices with slide-over Story Detail Drawer showing User Story, Acceptance Criteria, effort/priority/risk, and linked tickets), **Frame & Goals**, **Learning Strategy** (validation experiments), **Dev Strategy** (sprint sequencing & technical risks), Persona/Risk/Search filters, and full-document **Print / PDF** export.
- Includes deterministic referential validation in `render-story-map.mjs` verifying every story's `stepId` and `releaseId` against `backbone` and `releases`.
- Registered `/story-map-board` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.
