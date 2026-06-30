# CLAUDE.md — Deck Maker

## Current Phase
**Prototype** (Active) — Validate core concept, gather team feedback

## Project Vision
Self-serve web app that turns a topic into a styled PowerPoint deck via LLM. User describes topic, answers AI-generated style questions, downloads `.pptx`.

## Tech Stack
- **Backend:** Node.js 18+, Express 4.x, ES Modules
- **Frontend:** Vanilla HTML/CSS/JS (no framework, no build step)
- **PPTX:** pptxgenjs 3.x
- **LLM Providers:** Anthropic (Claude), Google Gemini, Groq (Llama) — selected via `LLM_PROVIDER` env var (default: `gemini`)

## Core Modules
| File | Purpose |
|------|---------|
| `server.js` | Express app, `/api/questions` and `/api/generate` endpoints |
| `lib/claude.js` | Multi-provider LLM abstraction, prompts, JSON extraction |
| `lib/buildPptx.js` | Deck spec JSON → .pptx binary via pptxgenjs |
| `public/index.html` | Single-page UI: topic → questions → download |
| `cli.js` | Terminal-based deck generation |

## Architecture
```
Topic → POST /api/questions → LLM → style questions
Answers → POST /api/generate → LLM → deck spec JSON → buildPptx → .pptx download
```

## Rules
Detailed rules are in `.claude/rules/`:
- `governance.md` — editing restrictions and scope boundaries
- `deck-spec-contract.md` — JSON contract between LLM and builder
- `implementation.md` — code style, error handling, how to add slide types/providers
- `security-cost-performance.md` — API key safety, cost control, performance targets
- `testing.md` — manual test checklists and edge cases
- `workflow.md` — progress tracking, task management, documentation sync

## Notes
- `lib/claude.js` is a legacy filename — it handles all 3 providers. Do not rename.
- `closing` slide type is remapped to `section` before rendering.
- Gemini is the default provider (free tier available).
