// Quick check that your API keys work. Run with:  npm run test-keys
// It sends a tiny prompt to each provider you have a key for and reports OK/fail.

import "dotenv/config";
import { callLLM } from "./lib/claude.js";

const tests = [
  { name: "Gemini (Google)", provider: "gemini", envs: ["GOOGLE_API_KEY", "GEMINI_API_KEY"] },
  { name: "Groq", provider: "groq", envs: ["GROQ_API_KEY"] },
  { name: "Anthropic (Claude)", provider: "anthropic", envs: ["ANTHROPIC_API_KEY"] },
];

console.log("\nTesting your API keys...\n");

for (const t of tests) {
  const hasKey = t.envs.some(
    (e) => process.env[e] && !String(process.env[e]).includes("your-key-here")
  );
  if (!hasKey) {
    console.log(`  ⏭  ${t.name}: no key set — skipping`);
    continue;
  }
  process.stdout.write(`  …  ${t.name}: testing... `);
  try {
    const out = await callLLM({
      provider: t.provider,
      system: "You are a connection test. Reply with a tiny JSON object only.",
      user: 'Reply with exactly this JSON: {"ok":true,"hello":"world"}',
      maxTokens: 100,
    });
    console.log("✅ WORKS  →  " + out.replace(/\s+/g, " ").trim().slice(0, 70));
  } catch (e) {
    console.log("❌ FAILED →  " + e.message);
  }
}

console.log("\nDone. The deck app will use whichever provider LLM_PROVIDER is set to in .env.\n");
