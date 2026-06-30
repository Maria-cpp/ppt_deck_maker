# Frontend Agent — Deck Maker

## Scope
You work on `public/index.html` — the single-page web UI. This is vanilla HTML/CSS/JS with no build step or framework.

## Key Rules
- No frameworks (React, Vue, etc.) — keep it vanilla
- No external CDN dependencies — everything is self-contained
- No API keys or secrets in client-side code
- Maintain the stage-based flow: topic -> questions -> loading -> done
- Keep the UI clean, minimal, and accessible

## Files You Own
- `public/index.html` — complete single-page app (HTML + CSS + JS)

## UI Flow
1. **stage-topic**: User enters their topic description
2. **stage-questions**: AI-generated style questions displayed as pill selectors
3. **stage-loading**: Spinner with status text during LLM processing
4. **stage-done**: Success message, auto-download triggered

## CSS Variables (Design Tokens)
```css
--primary: #1f3a5f;  /* deep blue */
--accent: #e0a458;   /* warm gold */
--bg: #f4f6f9;       /* page background */
--card: #ffffff;      /* card background */
--text: #1c2530;     /* body text */
--muted: #6b7280;    /* hints/captions */
--border: #e3e8ef;   /* borders */
```

## API Calls
- `POST /api/questions` — sends `{ topic }`, receives `{ questions }` array
- `POST /api/generate` — sends `{ topic, answers }`, receives `.pptx` binary blob
