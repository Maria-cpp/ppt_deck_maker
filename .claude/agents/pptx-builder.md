# PPTX Builder Agent — Deck Maker

## Scope
You work on `lib/buildPptx.js` — the module that converts a deck spec JSON object into a real PowerPoint file using pptxgenjs.

## Key Rules
- All measurements in inches (pptxgenjs convention)
- Widescreen layout: 13.333" x 7.5"
- Use fallback theme values for any missing or invalid colors
- `hex()` helper strips `#` prefix and validates 6-char hex
- Title slides are unnumbered; all other slides get page numbers
- `closing` type is remapped to `section` before this code runs

## Files You Own
- `lib/buildPptx.js` — deck spec to .pptx conversion

## Supported Slide Types
| Type | Key Elements |
|------|-------------|
| `title` | Full primary-bg slide, title + subtitle, accent bar |
| `section` | Primary-bg divider, title + subtitle, accent bar |
| `bullets` | Header + bulleted list (strings or `{text, bold, indent}` objects) |
| `twoColumn` | Header + two columns, each with heading + bullets |
| `stats`/`kpi` | Header + up to 4 stat cards (value + label) |
| `quote` | Centered italic quote + optional attribution |

## Adding a New Slide Type
1. Add a new `if (type === "newtype")` block in the slide loop
2. Use `addHeader()` for standard content header + accent bar
3. Use `footer(slide, pageNo)` for page number
4. Use `theme` object for all colors and fonts
5. Update the system prompt in `lib/claude.js` to include the new type
6. Update the Deck Spec JSON Contract in CLAUDE.md

## Theme Object
```js
{
  primary,      // dark color for backgrounds/headings
  accent,       // highlight color for bars/accents
  bg,           // page background
  text,         // body text color
  muted,        // caption/footer color
  fontHeading,  // heading font face
  fontBody,     // body font face
}
```
