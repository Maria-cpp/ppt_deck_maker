# Deck Maker

A small web app for your office team. Someone opens the page, describes a topic
or pastes in some data, answers a few quick style questions, and the app writes
**and styles** a PowerPoint for them to download — the same experience that
inspired your team, packaged as a self-serve tool.

How it works behind the scenes:

1. The team member types their topic.
2. The app asks Claude for a few tailored questions (audience, tone, style, length).
3. They pick their answers.
4. Claude writes the slide content **and chooses the colors, fonts and layout**.
5. The app turns that into a real `.pptx` file and downloads it.

---

## Important: you need an API key (separate from your Claude subscription)

Your Claude.ai plan powers the Claude app and Cowork. This app instead uses the
**Anthropic API**, which is a separate product with its own billing. You only set
this up once.

1. Go to **https://console.anthropic.com** and sign in (you can use the same login).
2. Open **Billing** and add a small amount of credit (e.g. $5–$10 to start).
   Each deck costs only a few cents, so this lasts a long time for a small team.
3. Open **API Keys** → **Create Key**. Copy the key (it starts with `sk-ant-...`).

Keep this key private — anyone with it can spend your credit.

---

## Run it on your own computer (to try it first)

You need **Node.js 18 or newer** installed (https://nodejs.org — get the "LTS"
version).

1. Open a terminal in this `deck-maker` folder.
2. Install the pieces it needs (only the first time):

   ```
   npm install
   ```

3. Make your settings file: copy `.env.example` to a new file named `.env`,
   open it, and paste your API key after `ANTHROPIC_API_KEY=`.

4. Start the app:

   ```
   npm start
   ```

5. Open **http://localhost:3000** in your browser. That's it.

While it's running on your machine, others on the same office Wi‑Fi can reach it
at `http://YOUR-COMPUTER-IP:3000`, but for "online for everyone" use the deploy
step below.

---

## Prefer a console (terminal) version? It's built in

Same API key, no browser or hosting needed. After `npm install` and creating
your `.env` (steps above), run:

```
npm run cli
```

It asks for your topic right in the terminal, asks the same AI-generated style
questions, then saves a `.pptx` into the folder. Best for one person at a time;
use the web/online version when you want the whole team to self-serve.

---

## Put it online for the whole team (recommended)

The easiest free/cheap way is **Render** (https://render.com). It hosts the app
at a URL anyone can open.

1. Put this `deck-maker` folder into a GitHub repository (GitHub Desktop makes
   this easy if you're new to it).
2. In Render: **New → Web Service**, connect the repo.
3. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Under **Environment**, add a variable:
   - Key: `ANTHROPIC_API_KEY`  Value: your `sk-ant-...` key
   - (optional) `ANTHROPIC_MODEL` = `claude-sonnet-4-6`
5. Deploy. Render gives you a public URL like
   `https://deck-maker.onrender.com` — share that with your team.

> Note: the API key lives **only** on the server (Render), never in the
> browser, so team members never see it and can't leak it.

Vercel, Railway, and Fly.io work the same way if you prefer one of those.

---

## Things you can easily change later

- **Lock it down:** add a simple shared password so only your office can use the
  public URL. (Ask Claude to add basic auth — it's a few lines.)
- **Force your brand:** right now the AI picks colors and fonts each time. If you
  later want every deck to use your company colors and logo, that's a small edit
  to `lib/buildPptx.js` and the prompt in `lib/claude.js`.
- **Cost control:** switch `ANTHROPIC_MODEL` to a cheaper model in `.env` if you
  want to spend even less per deck.

---

## What's in here

| File | What it does |
|------|--------------|
| `server.js` | The web server and its two endpoints. |
| `lib/claude.js` | Talks to Claude: makes the questions and the deck plan. |
| `lib/buildPptx.js` | Turns the deck plan into a real PowerPoint file. |
| `public/index.html` | The page your team sees and uses. |
| `.env.example` | Template for your settings/API key. |

---

## If something goes wrong

- **"No Anthropic API key found"** → you haven't made the `.env` file or the key
  is still the placeholder. Recheck step 3 above.
- **An error after "Generate deck"** → usually means the API key has no credit,
  or the topic was extremely long. Add credit, or shorten the input.
- **Download didn't start** → check your browser didn't block the download popup.
