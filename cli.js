// Console version of Deck Maker.
// Run with:  npm run cli
// Reuses the same engine as the web app (lib/claude.js + lib/buildPptx.js).

import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { getClarifyingQuestions, generateDeckSpec } from "./lib/claude.js";
import { buildPptx } from "./lib/buildPptx.js";

// --- tiny terminal helpers ---
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, (a) => res(a)));

const c = {
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
  blue: (s) => `\x1b[34m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
};

// Read possibly multi-line input: keep reading until a blank line.
async function askLong(label) {
  console.log(label + c.dim("  (press Enter twice when done)"));
  const lines = [];
  while (true) {
    const line = await ask("");
    if (line.trim() === "" && lines.length) break;
    if (line.trim() === "" && !lines.length) continue;
    lines.push(line);
  }
  return lines.join("\n").trim();
}

// Show numbered options and return the chosen option text.
async function askChoice(label, options) {
  console.log("\n" + c.bold(label));
  options.forEach((o, i) => console.log(`  ${c.blue(String(i + 1))}) ${o}`));
  while (true) {
    const raw = (await ask(c.dim("  choose a number > "))).trim();
    const n = parseInt(raw, 10);
    if (n >= 1 && n <= options.length) return options[n - 1];
    console.log(c.red("  Please type a number from the list."));
  }
}

async function main() {
  console.log("\n" + c.bold(c.blue("📊  Deck Maker — console")) + "\n");

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY.includes("your-key-here")) {
    console.log(c.red("No API key found.") + " Copy .env.example to .env and paste your key first.\n");
    rl.close();
    process.exit(1);
  }

  // 1. topic
  const topic = await askLong(c.bold("What's the deck about? Paste a topic or your data:"));
  if (!topic) { console.log("Nothing entered. Bye!"); rl.close(); return; }

  // 2. AI-generated clarifying questions
  process.stdout.write("\n" + c.dim("Thinking about your topic..."));
  let questions = [];
  try {
    questions = await getClarifyingQuestions(topic);
  } catch (e) {
    console.log("\n" + c.red("Couldn't load questions: ") + e.message);
    rl.close();
    process.exit(1);
  }
  process.stdout.write("\r" + " ".repeat(40) + "\r");

  const answers = {};
  for (const q of questions) {
    const opts = (q.options && q.options.length) ? q.options : ["Let AI decide"];
    answers[q.label] = await askChoice(q.label, opts);
  }

  // 3. generate + save
  console.log("\n" + c.dim("Writing and designing your slides... (up to a minute)"));
  let spec, buffer;
  try {
    spec = await generateDeckSpec(topic, answers);
    buffer = await buildPptx(spec);
  } catch (e) {
    console.log(c.red("\nGeneration failed: ") + e.message);
    rl.close();
    process.exit(1);
  }

  const safe = (spec.title || "presentation").replace(/[^a-z0-9]+/gi, "-").slice(0, 50) || "presentation";
  const outPath = path.resolve(process.cwd(), `${safe}.pptx`);
  fs.writeFileSync(outPath, buffer);

  console.log("\n" + c.green("✓ Done!") + "  Saved to:\n  " + c.bold(outPath) + "\n");
  rl.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
