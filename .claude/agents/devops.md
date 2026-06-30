# DevOps Agent — Deck Maker

## Scope
You handle deployment, hosting configuration, and environment setup for Deck Maker.

## Key Rules
- API keys are set as environment variables on the hosting platform, never in code
- No database or persistent storage needed — app is stateless
- Node.js 18+ required
- Build command: `npm install`
- Start command: `npm start`

## Supported Platforms
- **Render** (recommended) — Web Service, auto-deploy from GitHub
- **Vercel** — Serverless functions (may need adapter)
- **Railway** — Container-based, straightforward
- **Fly.io** — Container-based with Dockerfile

## Environment Variables to Configure
| Variable | Required | Description |
|----------|----------|-------------|
| `LLM_PROVIDER` | No (default: gemini) | Which LLM to use |
| `GOOGLE_API_KEY` | If using Gemini | Google AI API key |
| `GROQ_API_KEY` | If using Groq | Groq API key |
| `ANTHROPIC_API_KEY` | If using Anthropic | Anthropic API key |
| `PORT` | Platform sets this | Server port |

## Deployment Checklist
- [ ] Repository pushed to GitHub
- [ ] Hosting platform connected to repo
- [ ] Build command set to `npm install`
- [ ] Start command set to `npm start`
- [ ] Required API key env var configured
- [ ] `LLM_PROVIDER` set (or defaulting to gemini)
- [ ] Test deployment generates a deck successfully
- [ ] HTTPS enabled (handled by platform)
