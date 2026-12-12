# Fika docs

| File | What it covers |
|---|---|
| `../AGENTS.md` | Entry point for AI agents: stack, rules, commands, definition of done |
| `../CLAUDE.md` | Imports AGENTS.md for Claude Code |
| `PHASES.md` | The 7 build phases: goal, screens, what to build, done-when checklist |
| `../design/README.md` | Exported designs: PNG per screen + source files with exact values |
| `DESIGN.md` | Look and feel, colour usage, type scale, spacing, radius, motion, voice, accessibility |
| `COMPONENTS.md` | Functional/ES6 component conventions, templates, UI primitive inventory, do/don't |
| `ARCHITECTURE.md` | Folder structure, layer rules, state ownership, API boundary, mock API, navigation |
| `MONEY.md` | Minor units, formatting, quotes and rate lock, idempotency, transfer lifecycle, demo data |
| `SCREENS.md` | Every screen: route, purpose, states, links to the design canvas |
| `WIDGETS.md` | Home-screen widgets, Live Activity, Dynamic Island: data contract, deep links, lifecycle, design mapping |
| `../src/theme/tokens.ts` | Design tokens in code — the source of truth for every visual value |

Keep these files short and current. If code and docs disagree, fix whichever is wrong in the same change.

Test files (`*.test.*` and `*.spec.*`) and test-only helpers under `src/test/` are local-only and ignored by Git. Do not commit test files; keep local copies to run `npm test`.
