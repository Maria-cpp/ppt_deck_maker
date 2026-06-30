import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getClarifyingQuestions, generateDeckSpec } from "./lib/claude.js";
import { buildPptx } from "./lib/buildPptx.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Step 1: given a topic, return tailored clarifying questions.
app.post("/api/questions", async (req, res) => {
  try {
    const topic = (req.body?.topic || "").trim();
    if (!topic) return res.status(400).json({ error: "Please enter a topic or data first." });
    const questions = await getClarifyingQuestions(topic);
    res.json({ questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Something went wrong." });
  }
});

// Step 2: given topic + answers, generate the deck and stream the .pptx back.
app.post("/api/generate", async (req, res) => {
  try {
    const topic = (req.body?.topic || "").trim();
    const answers = req.body?.answers || {};
    if (!topic) return res.status(400).json({ error: "Missing topic." });

    const spec = await generateDeckSpec(topic, answers);
    const buffer = await buildPptx(spec);

    const safeName =
      (spec.title || "presentation").replace(/[^a-z0-9]+/gi, "-").slice(0, 50) || "presentation";
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}.pptx"`);
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Something went wrong." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n  Deck Maker running:  http://localhost:${PORT}\n`);
});
