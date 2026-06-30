// Turns a JSON "deck spec" (produced by Claude) into a real .pptx file.
// Returns a Node Buffer containing the presentation.

import PptxGenJS from "pptxgenjs";

const FALLBACK_THEME = {
  primary: "1A2744",   // deep navy
  accent: "2E86DE",    // vibrant blue
  bg: "FFFFFF",
  text: "2D3436",
  muted: "636E72",
  fontHeading: "Calibri",
  fontBody: "Calibri",
};

// Strip a leading "#" and validate a hex color; fall back if invalid.
function hex(value, fallback) {
  if (typeof value !== "string") return fallback;
  const c = value.replace("#", "").trim();
  return /^[0-9a-fA-F]{6}$/.test(c) ? c.toUpperCase() : fallback;
}

// Lighten a hex color by mixing with white
function lighten(hexColor, amount = 0.15) {
  const r = parseInt(hexColor.slice(0, 2), 16);
  const g = parseInt(hexColor.slice(2, 4), 16);
  const b = parseInt(hexColor.slice(4, 6), 16);
  const nr = Math.round(r + (255 - r) * amount);
  const ng = Math.round(g + (255 - g) * amount);
  const nb = Math.round(b + (255 - b) * amount);
  return [nr, ng, nb].map(c => c.toString(16).padStart(2, "0")).join("").toUpperCase();
}

// Darken a hex color
function darken(hexColor, amount = 0.15) {
  const r = parseInt(hexColor.slice(0, 2), 16);
  const g = parseInt(hexColor.slice(2, 4), 16);
  const b = parseInt(hexColor.slice(4, 6), 16);
  const nr = Math.round(r * (1 - amount));
  const ng = Math.round(g * (1 - amount));
  const nb = Math.round(b * (1 - amount));
  return [nr, ng, nb].map(c => c.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function buildTheme(t = {}) {
  return {
    primary: hex(t.primary, FALLBACK_THEME.primary),
    accent: hex(t.accent, FALLBACK_THEME.accent),
    bg: hex(t.bg, FALLBACK_THEME.bg),
    text: hex(t.text, FALLBACK_THEME.text),
    muted: hex(t.muted, FALLBACK_THEME.muted),
    fontHeading: t.fontHeading || FALLBACK_THEME.fontHeading,
    fontBody: t.fontBody || FALLBACK_THEME.fontBody,
  };
}

export function buildPptx(spec = {}) {
  const theme = buildTheme(spec.theme);
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: 13.333, height: 7.5 });
  pptx.layout = "WIDE";
  pptx.author = "Deck Maker";
  pptx.company = spec.company || "";
  pptx.title = spec.title || "Presentation";

  const W = 13.333;
  const H = 7.5;
  const primaryLight = lighten(theme.primary, 0.9);
  const accentLight = lighten(theme.accent, 0.85);

  // Add speaker notes to a slide
  const addNotes = (slide, s) => {
    if (s.notes) {
      slide.addNotes(String(s.notes));
    }
  };

  // Decorative side stripe on content slides
  const addSideStripe = (slide) => {
    // Thin left border stripe
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: 0, w: 0.08, h: H,
      fill: { color: theme.primary },
    });
  };

  // Top decorative bar for content slides
  const addTopBar = (slide) => {
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: 0, w: W, h: 0.06,
      fill: { color: theme.accent },
    });
  };

  // Bottom bar with gradient feel
  const addBottomBar = (slide) => {
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: H - 0.7, w: W, h: 0.7,
      fill: { color: primaryLight },
    });
  };

  const footer = (slide, idx) => {
    addBottomBar(slide);
    // Page number in accent circle
    slide.addShape(pptx.ShapeType.ellipse, {
      x: W - 1.1, y: H - 0.55, w: 0.4, h: 0.4,
      fill: { color: theme.primary },
    });
    slide.addText(String(idx), {
      x: W - 1.1, y: H - 0.55, w: 0.4, h: 0.4,
      align: "center", valign: "middle",
      fontSize: 11, bold: true, color: "FFFFFF", fontFace: theme.fontBody,
    });
    if (spec.footerText) {
      slide.addText(spec.footerText, {
        x: 0.5, y: H - 0.55, w: 8, h: 0.4,
        align: "left", valign: "middle",
        fontSize: 10, color: theme.muted, fontFace: theme.fontBody,
      });
    }
  };

  const slides = Array.isArray(spec.slides) ? spec.slides : [];
  let pageNo = 0;

  for (const s of slides) {
    const type = (s.type || "bullets").toLowerCase();
    const slide = pptx.addSlide();

    // ============ TITLE SLIDE ============
    if (type === "title") {
      slide.background = { color: theme.primary };

      // Large decorative accent shape (angled block)
      slide.addShape(pptx.ShapeType.rect, {
        x: -1, y: -1, w: 6, h: 9.5,
        fill: { color: darken(theme.primary, 0.2) },
        rotate: 0,
      });

      // Accent strip
      slide.addShape(pptx.ShapeType.rect, {
        x: 4.8, y: 0, w: 0.12, h: H,
        fill: { color: theme.accent },
      });

      // Small accent dots/shapes for visual interest
      slide.addShape(pptx.ShapeType.ellipse, {
        x: W - 2, y: 0.8, w: 0.3, h: 0.3,
        fill: { color: theme.accent },
      });
      slide.addShape(pptx.ShapeType.ellipse, {
        x: W - 1.4, y: 1.2, w: 0.15, h: 0.15,
        fill: { color: lighten(theme.accent, 0.3) },
      });

      // Title text
      slide.addText(s.title || spec.title || "Presentation", {
        x: 5.4, y: 1.8, w: W - 6.2, h: 2.2,
        fontSize: 42, bold: true, color: "FFFFFF", fontFace: theme.fontHeading,
        align: "left", valign: "bottom", lineSpacingMultiple: 1.1,
      });

      // Accent underline for title
      slide.addShape(pptx.ShapeType.rect, {
        x: 5.4, y: 4.15, w: 2.0, h: 0.08,
        fill: { color: theme.accent },
      });

      if (s.subtitle) {
        slide.addText(s.subtitle, {
          x: 5.4, y: 4.5, w: W - 6.2, h: 1.2,
          fontSize: 18, color: lighten(theme.primary, 0.7), fontFace: theme.fontBody,
          align: "left", lineSpacingMultiple: 1.3,
        });
      }

      // Bottom accent bar
      slide.addShape(pptx.ShapeType.rect, {
        x: 0, y: H - 0.15, w: W, h: 0.15,
        fill: { color: theme.accent },
      });

      addNotes(slide, s);
      continue; // title slide is unnumbered
    }

    pageNo += 1;
    slide.background = { color: theme.bg };

    // ============ SECTION SLIDE ============
    if (type === "section") {
      slide.background = { color: theme.primary };

      // Decorative large number/shape
      slide.addShape(pptx.ShapeType.rect, {
        x: 0, y: 0, w: W, h: 0.08,
        fill: { color: theme.accent },
      });

      // Large decorative circle
      slide.addShape(pptx.ShapeType.ellipse, {
        x: W - 4, y: -2, w: 6, h: 6,
        fill: { color: lighten(theme.primary, 0.08) },
      });

      // Section number
      slide.addText(String(pageNo).padStart(2, "0"), {
        x: 0.8, y: 1.2, w: 2, h: 1.5,
        fontSize: 72, bold: true, color: theme.accent, fontFace: theme.fontHeading,
        align: "left",
      });

      // Accent line
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.8, y: 2.8, w: 1.8, h: 0.08,
        fill: { color: theme.accent },
      });

      slide.addText(s.title || "", {
        x: 0.8, y: 3.1, w: W - 2, h: 1.5,
        fontSize: 36, bold: true, color: "FFFFFF", fontFace: theme.fontHeading,
        align: "left", valign: "top", lineSpacingMultiple: 1.1,
      });
      if (s.subtitle) {
        slide.addText(s.subtitle, {
          x: 0.85, y: 4.6, w: W - 2, h: 1.0,
          fontSize: 18, color: lighten(theme.primary, 0.6), fontFace: theme.fontBody,
          lineSpacingMultiple: 1.3,
        });
      }

      // Bottom accent
      slide.addShape(pptx.ShapeType.rect, {
        x: 0, y: H - 0.12, w: W, h: 0.12,
        fill: { color: theme.accent },
      });

      addNotes(slide, s);
      footer(slide, pageNo);
      continue;
    }

    // ---- visual setup for content slides ----
    addSideStripe(slide);
    addTopBar(slide);

    // ---- standard header for content slides ----
    const addHeader = () => {
      // Section indicator dot
      slide.addShape(pptx.ShapeType.ellipse, {
        x: 0.5, y: 0.5, w: 0.18, h: 0.18,
        fill: { color: theme.accent },
      });
      slide.addText(s.title || "", {
        x: 0.9, y: 0.35, w: W - 1.8, h: 0.7,
        fontSize: 26, bold: true, color: theme.primary, fontFace: theme.fontHeading,
      });
      // Underline accent
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.9, y: 1.15, w: 1.6, h: 0.05,
        fill: { color: theme.accent },
      });
    };

    // ============ QUOTE SLIDE ============
    if (type === "quote") {
      // Large quotation mark background
      slide.addText("\u201C", {
        x: 0.5, y: 0.3, w: 3, h: 3,
        fontSize: 200, color: accentLight, fontFace: "Georgia",
        align: "left", valign: "top",
      });

      // Accent vertical bar
      slide.addShape(pptx.ShapeType.rect, {
        x: 1.5, y: 2.5, w: 0.08, h: 2.8,
        fill: { color: theme.accent },
      });

      slide.addText(s.quote || "", {
        x: 2.0, y: 2.4, w: W - 3.5, h: 2.6,
        fontSize: 26, italic: true, color: theme.primary, fontFace: theme.fontHeading,
        align: "left", valign: "middle", lineSpacingMultiple: 1.4,
      });

      if (s.attribution) {
        // Accent dash before attribution
        slide.addShape(pptx.ShapeType.rect, {
          x: 2.0, y: 5.4, w: 0.6, h: 0.04,
          fill: { color: theme.accent },
        });
        slide.addText(s.attribution, {
          x: 2.8, y: 5.2, w: W - 4, h: 0.5,
          fontSize: 16, bold: true, color: theme.muted, fontFace: theme.fontBody,
          align: "left",
        });
      }

      addNotes(slide, s);
      footer(slide, pageNo);
      continue;
    }

    // ============ STATS / KPI SLIDE ============
    if (type === "stats" || type === "kpi") {
      addHeader();
      const stats = Array.isArray(s.stats) ? s.stats.slice(0, 4) : [];
      const n = Math.max(stats.length, 1);
      const gap = 0.35;
      const totalW = W - 1.6;
      const cardW = (totalW - gap * (n - 1)) / n;
      const cardH = 3.2;
      const startY = 1.8;

      stats.forEach((st, i) => {
        const x = 0.8 + i * (cardW + gap);

        // Card background with rounded corners
        slide.addShape(pptx.ShapeType.roundRect, {
          x, y: startY, w: cardW, h: cardH, rectRadius: 0.15,
          fill: { color: theme.primary },
          shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.15 },
        });

        // Top accent strip on each card
        slide.addShape(pptx.ShapeType.rect, {
          x: x + 0.3, y: startY + 0.3, w: cardW - 0.6, h: 0.06,
          fill: { color: theme.accent },
        });

        // Value
        slide.addText(String(st.value ?? ""), {
          x, y: startY + 0.5, w: cardW, h: 1.4,
          fontSize: 44, bold: true, color: "FFFFFF", align: "center",
          fontFace: theme.fontHeading,
        });

        // Label
        slide.addText(String(st.label ?? ""), {
          x: x + 0.25, y: startY + 1.9, w: cardW - 0.5, h: 1.0,
          fontSize: 14, color: lighten(theme.primary, 0.65), align: "center",
          fontFace: theme.fontBody, lineSpacingMultiple: 1.2,
        });
      });

      addNotes(slide, s);
      footer(slide, pageNo);
      continue;
    }

    // ============ TWO COLUMN SLIDE ============
    if (type === "twocolumn" || type === "two_column" || type === "columns") {
      addHeader();
      const cols = [s.left, s.right];
      const colW = (W - 1.6 - 0.5) / 2;
      const startY = 1.5;

      cols.forEach((col, i) => {
        if (!col) return;
        const x = 0.7 + i * (colW + 0.5);

        // Column background card
        slide.addShape(pptx.ShapeType.roundRect, {
          x, y: startY, w: colW, h: 4.8, rectRadius: 0.12,
          fill: { color: i === 0 ? primaryLight : accentLight },
          shadow: { type: "outer", blur: 4, offset: 1, color: "000000", opacity: 0.08 },
        });

        // Column heading with accent bar
        if (col.heading) {
          slide.addShape(pptx.ShapeType.rect, {
            x: x + 0.3, y: startY + 0.25, w: 0.06, h: 0.5,
            fill: { color: i === 0 ? theme.primary : theme.accent },
          });
          slide.addText(col.heading, {
            x: x + 0.55, y: startY + 0.2, w: colW - 0.9, h: 0.6,
            fontSize: 17, bold: true, color: i === 0 ? theme.primary : darken(theme.accent, 0.3),
            fontFace: theme.fontHeading, valign: "middle",
          });
        }

        const bullets = Array.isArray(col.bullets) ? col.bullets : [];
        slide.addText(
          bullets.map((b) => ({
            text: String(b),
            options: {
              bullet: { code: "2022" },
              color: theme.text,
              paraSpaceAfter: 6,
            },
          })),
          {
            x: x + 0.35, y: startY + 1.0, w: colW - 0.7, h: 3.5,
            fontSize: 15, color: theme.text, fontFace: theme.fontBody,
            lineSpacingMultiple: 1.25, valign: "top",
          }
        );
      });

      // Vertical divider
      slide.addShape(pptx.ShapeType.rect, {
        x: W / 2 - 0.02, y: startY + 0.5, w: 0.04, h: 3.8,
        fill: { color: theme.muted },
      });

      addNotes(slide, s);
      footer(slide, pageNo);
      continue;
    }

    // ============ BULLETS SLIDE (default) ============
    addHeader();
    const bullets = Array.isArray(s.bullets) ? s.bullets : (s.body ? [s.body] : []);

    // Light accent background panel for bullets area
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.5, w: W - 1.2, h: H - 2.5, rectRadius: 0.12,
      fill: { color: primaryLight },
    });

    slide.addText(
      bullets.map((b, idx) => {
        if (b && typeof b === "object") {
          return {
            text: String(b.text || ""),
            options: {
              bullet: { code: "25CF" },
              bold: !!b.bold,
              color: theme.text,
              indentLevel: b.indent || 0,
              paraSpaceAfter: 8,
            },
          };
        }
        return {
          text: String(b),
          options: {
            bullet: { code: "25CF" },
            color: theme.text,
            paraSpaceAfter: 8,
          },
        };
      }),
      {
        x: 1.0, y: 1.8, w: W - 2.0, h: H - 3.0,
        fontSize: 17, color: theme.text, fontFace: theme.fontBody,
        lineSpacingMultiple: 1.35, valign: "top",
      }
    );

    addNotes(slide, s);
    footer(slide, pageNo);
  }

  // pptxgenjs returns a Promise<Buffer> when outputType is "nodebuffer"
  return pptx.write({ outputType: "nodebuffer" });
}
