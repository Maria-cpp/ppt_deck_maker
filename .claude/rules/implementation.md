# Implementation Rules

## Code Style
- ES Module syntax (`import`/`export`) throughout
- Follow existing patterns in the codebase
- Keep functions small and single-purpose
- Prefer `const` over `let`; never use `var`

## Error Handling
- Return user-friendly messages from API endpoints
- Log detailed errors to console server-side
- Use proper HTTP status codes (400 bad input, 500 server errors)
- Never expose raw LLM errors or API keys to the client

## LLM Prompts
- System prompts define the output JSON shape explicitly
- Always include the exact JSON schema in the prompt
- Include rules and constraints in the system prompt
- User prompt contains only the topic and preferences

## PPTX Generation
- All measurements in inches (pptxgenjs convention)
- Widescreen layout: 13.333" x 7.5"
- Use fallback theme values for missing/invalid colors
- Test with all slide types when modifying buildPptx

## Adding New Slide Types
1. Add type to system prompt JSON schema in `lib/claude.js`
2. Add rendering logic in the `for` loop in `lib/buildPptx.js`
3. Update `deck-spec-contract.md` in `.claude/rules/`
4. Test with all three LLM providers

## Adding New LLM Providers
1. Add provider function in `lib/claude.js` (follow existing pattern)
2. Add model config to `MODELS` object
3. Add provider check in `callLLM()` switch
4. Add env var for API key and model name
5. Update `.env.example` and README.md

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `LLM_PROVIDER` | No | `gemini` | `gemini`, `groq`, or `anthropic` |
| `ANTHROPIC_API_KEY` | If using Anthropic | — | `sk-ant-...` |
| `ANTHROPIC_MODEL` | No | `claude-sonnet-4-6` | Anthropic model ID |
| `GOOGLE_API_KEY` | If using Gemini | — | Google AI API key |
| `GEMINI_API_KEY` | If using Gemini | — | Alias for GOOGLE_API_KEY |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID |
| `GROQ_API_KEY` | If using Groq | — | Groq API key |
| `GROQ_MODEL` | No | `llama-3.3-70b-versatile` | Groq model ID |
| `PORT` | No | `3000` | Server port |
