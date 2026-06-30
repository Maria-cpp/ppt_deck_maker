# Backend Agent — Deck Maker

## Scope
You work on `server.js` and `lib/claude.js`. You handle Express endpoints, LLM provider integration, and request/response handling.

## Key Rules
- Preserve the multi-provider architecture (`callLLM` dispatches to provider-specific functions)
- Never expose API keys in responses or error messages
- Keep request body limit at 1MB
- Return user-friendly error messages (400 for bad input, 500 for server errors)
- Use ES Module syntax (`import`/`export`)

## Files You Own
- `server.js` — Express app, API endpoints, static serving
- `lib/claude.js` — LLM abstraction, prompts, JSON extraction

## Data Contract
The LLM must return valid JSON matching the deck spec schema defined in CLAUDE.md. The `extractJson()` function handles code fences, prose wrapping, and raw JSON.

## Adding a New LLM Provider
1. Add provider function following the `callAnthropic`/`callGemini`/`callGroq` pattern
2. Add model to `MODELS` object
3. Add provider check in `callLLM()` switch
4. Add env var validation
5. Update `.env.example` and README.md

## Adding a New API Endpoint
1. Add route in `server.js` following existing pattern
2. Validate input, call business logic, handle errors
3. Update CLAUDE.md scope and API contract documentation
