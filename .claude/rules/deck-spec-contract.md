# Deck Spec JSON Contract

The LLM produces and `buildPptx` consumes this JSON shape. This is the critical data contract.

```json
{
  "title": "string",
  "footerText": "string (optional)",
  "company": "string (optional)",
  "theme": {
    "primary": "#hex (dark, for title backgrounds & headings)",
    "accent": "#hex (complementary highlight)",
    "bg": "#hex (page background, usually white)",
    "text": "#hex (dark body text)",
    "muted": "#hex (grey for captions)",
    "fontHeading": "safe font name (Calibri, Georgia, Arial, etc.)",
    "fontBody": "safe font name"
  },
  "slides": [
    { "type": "title", "title": "...", "subtitle": "..." },
    { "type": "section", "title": "...", "subtitle": "..." },
    { "type": "bullets", "title": "...", "bullets": ["..."] },
    { "type": "twoColumn", "title": "...", "left": { "heading": "...", "bullets": ["..."] }, "right": { "heading": "...", "bullets": ["..."] } },
    { "type": "stats", "title": "...", "stats": [{ "value": "42%", "label": "..." }] },
    { "type": "quote", "quote": "...", "attribution": "..." },
    { "type": "closing", "title": "...", "subtitle": "..." }
  ]
}
```

## Supported Slide Types

| Type | Required Fields | Notes |
|------|----------------|-------|
| `title` | `title` | Opening slide, unnumbered, primary bg |
| `section` | `title` | Section divider, primary bg |
| `bullets` | `title`, `bullets[]` | Default content slide |
| `twoColumn` | `title`, `left`, `right` | Each column: `heading` + `bullets[]` |
| `stats`/`kpi` | `title`, `stats[]` | Max 4 cards, each: `value` + `label` |
| `quote` | `quote` | Optional `attribution` |
| `closing` | `title` | Converted to `section` internally |

## Contract Rules

- `closing` slides are remapped to `section` before rendering
- Hex colors accept optional `#` prefix; invalid values fall back to defaults
- `stats` capped at 4 items
- `bullets` can be strings or `{ text, bold, indent }` objects
- Font names must be common/safe (Calibri, Arial, Georgia, etc.)
