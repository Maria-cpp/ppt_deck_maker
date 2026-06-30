// LLM calls for Deck Maker — supports multiple providers.
// Pick the provider with LLM_PROVIDER in your .env:  gemini | groq | anthropic
// (kept this filename so server.js / cli.js imports don't change.)

import Anthropic from "@anthropic-ai/sdk";

const PROVIDER = (process.env.LLM_PROVIDER || "gemini").toLowerCase();

const MODELS = {
  anthropic: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
  gemini: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  groq: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
};

export function activeProvider() {
  return PROVIDER;
}

// --- unified entry point: returns the model's raw text reply ---
export async function callLLM({ system, user, maxTokens = 4096, provider = PROVIDER, json = true }) {
  const p = (provider || "").toLowerCase();
  if (p === "anthropic" || p === "claude") return callAnthropic({ system, user, maxTokens });
  if (p === "gemini" || p === "google") return callGemini({ system, user, maxTokens, json });
  if (p === "groq") return callGroq({ system, user, maxTokens, json });
  throw new Error(`Unknown LLM_PROVIDER "${provider}". Use gemini, groq, or anthropic.`);
}

async function callAnthropic({ system, user, maxTokens }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || key.includes("your-key-here")) throw new Error("ANTHROPIC_API_KEY is missing in .env");
  const client = new Anthropic({ apiKey: key });
  const msg = await client.messages.create({
    model: MODELS.anthropic, max_tokens: maxTokens, system,
    messages: [{ role: "user", content: user }],
  });
  return msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
}

async function callGemini({ system, user, maxTokens, json }) {
  const key = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GOOGLE_API_KEY is missing in .env");
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${MODELS.gemini}:generateContent?key=${key}`;
  const body = {
    system_instruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.7,
      ...(json ? { responseMimeType: "application/json" } : {}),
    },
  };
  const res = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Gemini API ${res.status}: ${t.slice(0, 300)}`);
  }
  const data = await res.json();
  if (!data?.candidates?.[0]?.content?.parts) {
    console.error("Gemini unexpected response:", JSON.stringify(data).slice(0, 500));
  }
  const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  if (!text) throw new Error("Gemini returned no text (possibly blocked content or quota hit).");
  return text;
}

async function callGroq({ system, user, maxTokens, json }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is missing in .env");
  const body = {
    model: MODELS.groq,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    max_tokens: maxTokens,
    temperature: 0.7,
    ...(json ? { response_format: { type: "json_object" } } : {}),
  };
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Groq API ${res.status}: ${t.slice(0, 300)}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "";
  if (!text) throw new Error("Groq returned no text.");
  return text;
}

// Pull the first {...} JSON object out of a reply, tolerating code fences / prose.
function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) {
    console.error("extractJson failed. Raw LLM response:", text.slice(0, 500));
    throw new Error("Model did not return JSON.");
  }
  let jsonStr = raw.slice(start, end + 1);
  try {
    return JSON.parse(jsonStr);
  } catch (_) {
    // Attempt to fix common LLM JSON issues: trailing commas, unescaped newlines
    jsonStr = jsonStr
      .replace(/,\s*([\]}])/g, "$1")              // trailing commas
      .replace(/(["\w\d])\s*\n\s*(["\w\d{[])/g, "$1,$2") // missing commas
      .replace(/[\x00-\x1f]/g, (c) => c === "\n" || c === "\r" || c === "\t" ? c : ""); // control chars
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error("extractJson parse failed. Cleaned JSON:", jsonStr.slice(0, 500));
      throw new Error("Model returned malformed JSON. Please try again.");
    }
  }
}

// -------- Step 1: clarifying questions --------
export async function getClarifyingQuestions(topic) {
  const system =
    "You help a non-designer turn an idea into a polished slide deck. " +
    "Given their topic, produce 3-4 short multiple-choice questions you need " +
    "answered before building the deck — covering audience, tone, visual " +
    "style/color mood, and length. Make options concrete and specific to their " +
    "topic. Respond with ONLY JSON in this exact shape: " +
    '{"questions":[{"id":"audience","label":"...","options":["..","..","..","Let AI decide"]}]}. ' +
    'Always include "Let AI decide" as the last option of every question.';
  const text = await callLLM({ system, user: `Topic / data for the deck:\n${topic}`, maxTokens: 2048 });
  console.log("DEBUG questions raw:", text.slice(0, 500));
  const parsed = extractJson(text);
  return Array.isArray(parsed.questions) ? parsed.questions : [];
}

// -------- Step 2: full styled deck spec --------
export async function generateDeckSpec(topic, answers) {
  const answerText = Object.entries(answers || {})
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");

  const system = `You are a world-class presentation consultant (McKinsey/BCG caliber) who creates executive-level, content-rich slide decks. Your decks are known for substantive, insightful content with real data — never generic filler. Every slide teaches the audience something specific and valuable.

Your job: Build a compelling, detailed 10-slide deck with real facts, specific data points, concrete examples, and expert-level insights. Every slide MUST include detailed speaker notes.

Return ONLY JSON, no prose.

JSON shape:
{
  "title": "Compelling, specific deck title",
  "footerText": "short footer label or empty string",
  "theme": {
    "primary": "#hex (dark, used for title backgrounds & headings)",
    "accent": "#hex (a complementary highlight color)",
    "bg": "#hex (light page background, usually #FFFFFF or near-white)",
    "text": "#hex (dark body text)",
    "muted": "#hex (grey for captions)",
    "fontHeading": "a common, safe font name e.g. Calibri, Georgia, Arial",
    "fontBody": "a common, safe font name"
  },
  "slides": [
    {"type":"title","title":"...","subtitle":"A compelling subtitle that frames the narrative","notes":"Detailed speaker notes: welcome the audience, introduce yourself, explain why this topic matters now, preview the deck structure. 3-5 sentences minimum."},
    {"type":"section","title":"...","subtitle":"optional","notes":"Transition notes explaining what this section covers and why it matters."},
    {"type":"bullets","title":"...","bullets":["Detailed point with specific example or data","..."],"notes":"Expanded talking points for each bullet. Include additional context, anecdotes, or data the speaker should mention. 4-6 sentences."},
    {"type":"twoColumn","title":"...","left":{"heading":"...","bullets":["..."]},"right":{"heading":"...","bullets":["..."]},"notes":"Explain the comparison in depth. Which side is more important and why? What should the audience take away?"},
    {"type":"stats","title":"...","stats":[{"value":"42%","label":"Specific metric with context"}],"notes":"Source citations for each stat. Explain what each number means in practical terms and why it matters."},
    {"type":"quote","quote":"A real, attributable quote from a known figure","attribution":"Name, Title/Role","notes":"Context about who said this and why. How does this quote connect to the presentation's thesis?"},
    {"type":"closing","title":"...","subtitle":"optional contact line","notes":"Summarize the 3 key takeaways. Suggest next steps or call to action. Thank the audience."}
  ]
}

SPEAKER NOTES RULES (CRITICAL):
- EVERY slide MUST have a "notes" field with 3-6 sentences of detailed speaker notes.
- Notes should contain what the presenter should SAY — expanded talking points, transitions, additional data, anecdotes.
- Notes for bullets slides: elaborate on each bullet with context the audience needs to hear.
- Notes for stats slides: cite sources, explain methodology, give real-world implications.
- Notes for quote slides: explain who the person is and why the quote matters.
- Notes should feel like a script — a nervous presenter should be able to read them verbatim and sound knowledgeable.

CONTENT QUALITY RULES:
- Each bullet must be a COMPLETE thought with specifics — never vague ("AI helps businesses" is BAD, "JPMorgan's COiN platform reviews 12,000 commercial loan contracts in seconds vs. 360,000 lawyer-hours annually" is GOOD).
- Use 5-6 detailed bullets per bullets slide. Each bullet should be 12-25 words with real substance.
- Include real statistics, company names, dollar amounts, percentages, and year references.
- Stats slides: use 3-4 impactful metrics with specific numbers and clear contextual labels.
- Quote slides: use real quotes from recognized industry leaders with proper attribution (full name and role).
- twoColumn slides: meaningful comparisons (before/after, traditional vs modern) with 3-4 substantive bullets per column.
- Section slides: narrative transitions that set up what's coming next.
- Tell a story arc: Problem/Context → Current State → Key Areas of Impact → Data & Evidence → Future Outlook → Call to Action.

STRUCTURE RULES:
- Exactly 10 slides. Start with "title", end with "closing".
- Mix slide types strategically: at least 1 stats, 1 twoColumn, 1 quote, and multiple bullets slides.
- Choose a sophisticated, modern color theme that fits the topic's industry.
- Ensure strong contrast between text and backgrounds.`;

  const user = `Topic / data:\n${topic}\n\nUser preferences:\n${answerText || "(none given — choose good defaults)"}`;
  const text = await callLLM({ system, user, maxTokens: 8192 });
  const spec = extractJson(text);
  // "closing" reuses the section layout under the hood
  spec.slides = (spec.slides || []).map((s) =>
    (s.type || "").toLowerCase() === "closing" ? { ...s, type: "section" } : s
  );
  return spec;
}
