# Security, Cost Control & Performance

## Security

### API Key Protection
- API keys in `.env` only, never in client-side code
- `.env` must be in `.gitignore`
- Server never exposes keys in responses or error messages

### Input Handling
- Topic input trimmed and validated for presence
- Request body limited to 1MB
- Filenames sanitized in Content-Disposition headers
- No user input passed directly to shell commands

### Deployment
- API keys as environment variables on hosting platform
- No keys in repository, CI/CD logs, or client bundles

## Cost Control

### LLM Usage
- 2 LLM calls per deck (questions + generation)
- Default to cost-effective models (Gemini Flash, Groq Llama)
- `maxTokens` capped: 1024 for questions, 4096 for generation
- Model configurable via env vars

### Strategies
- Gemini as default (free tier available)
- Groq for fastest/cheapest inference
- Anthropic for highest quality
- Keep prompts concise to minimize tokens

## Performance

### Response Time Targets
- Questions endpoint: < 5 seconds
- Generate endpoint: < 30 seconds (LLM bottleneck)
- PPTX build from spec: < 1 second

### Concurrency
- Express handles concurrent requests natively
- Each request independent (no shared state)
- LLM calls async and non-blocking
- No caching needed (stateless)

### Frontend
- Single HTML file, no build step = instant load
- No external CDN dependencies
