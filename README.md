<p align="center"><img src="assets/logo.svg" width="72" alt="Dev Engine logo"></p>
<h1 align="center">Dev Engine</h1>
<p align="center"><b>Build, run, test and fix software, websites and web apps — right in your browser.</b><br>
A Replit-style online IDE with an AI Agent that runs your code, runs your tests and fixes the bugs for you.</p>

<p align="center"><a href="https://myselflittle-collab.github.io/Dev-Engine/"><b>▶ Open Dev Engine</b></a></p>

<p align="center"><a href="https://github.com/myselflittle-collab/Dev-Engine/actions/workflows/ci.yml"><img src="https://github.com/myselflittle-collab/Dev-Engine/actions/workflows/ci.yml/badge.svg" alt="CI status"></a></p>

**Why it exists:** many people have an idea but only a tablet, a phone or an old laptop, and no budget for a cloud IDE. Dev Engine gives them one free place to go from a description to a tested, working project. Read the [vision](docs/VISION.md) and [roadmap](ROADMAP.md).

> **Project status:** early stage, built by one developer. Bug reports and contributors are very welcome.

![Visual website builder with animation assistant](docs/screenshot-builder.png)

![Dev Engine workspace with the AI Agent fixing a failing test](docs/screenshot-agent.png)

## ✨ Just describe it

Type what you want on the home screen:

- **“Make a website for my pet clinic called PetHealer”** → the connected AI designs a site from your description and opens it in the **visual website builder**. Without an AI you get an editable, animated template (12 business types: café, clinic, gym, salon, shop, portfolio, wedding, travel, startup…)
- **“Build a todo app”**, “expense tracker”, “snake game”, “weather app”, “calculator”, “quiz”, “kanban”, “drawing pad”… → generates a **working app** with code and unit tests
- Anything else → with an AI connected, the Agent builds it from scratch

No API key is needed for the builder, the design assistant or the app templates.

### Visual website builder (like Figma — but with animation)
- Tap anything to select it; tap again to edit text right on the page
- Upload **photos and videos** from your iPad/phone, or paste YouTube links
- Add sections (hero, services, gallery, video, pricing, testimonials, contact form, map, footer, free-drag canvas) and elements (text, buttons, images, videos, cards, shapes, emoji…)
- **Animations:** 12 entrance effects (slide, zoom, bounce, flip, blur, typewriter…), hover effects, looping effects (pulse, float, spin, heartbeat…), background effects (moving gradient, parallax, slow-zoom, floating bubbles), timing and delays, one-click presets
- **3D:** say *“make a 3D website…”* or *“make it 3D”* → rotating 3D product in the hero, upload your own **.glb 3D models** (drag to rotate, pinch to zoom, **View in your room** with AR on iPhone/iPad), 3D flip/rise entrances, cards that tilt in 3D under your finger, a moving 3D grid floor and sections that tilt into view while scrolling
- **🤖 Design assistant (works offline):** *“animate the hero with bounce”*, *“make buttons pulse”*, *“dark mode”*, *“change title to "Fresh Cakes"”*, *“add a pricing section”*, *“make it faster”*, *“undo”*…
- Desktop / tablet / phone preview, undo/redo, layers, themes and Google Fonts
- **Publish:** full-screen preview, GitHub Pages, ZIP, single HTML file, or open as code

### The Agent
Describe a game, tool, shop or animated website. The Agent:
1. **asks** a few questions, and reads a GitHub project you link as a reference,
2. **plans** the features and every file, for you to approve or change,
3. **builds** a few files at a time, so large projects are not cut off,
4. **runs** the app, **runs its tests** and **presses its buttons**,
5. **fixes** errors, failing tests and buttons that do nothing, then checks again.

If the AI's allowance runs out, finished files are kept and **Continue building** picks up from there, with the same AI or another one. You can also paste broken code on the home screen to have it fixed.

**Where the intelligence comes from:** Dev Engine does the planning steps, running, testing and checking. The thinking and code writing come from the AI you connect, so a stronger model gives better results. The default, Puter, needs a free account and has a limited free allowance.

### Connect any AI (optional)
Claude, ChatGPT, **Gemini (free key)**, **Groq (free tier)**, **OpenRouter (free models)**, DeepSeek, Mistral, Ollama (local) or any OpenAI-compatible API — via **🔌 Connect AI**.

## Features

| Area | What you get |
|---|---|
| **Workspace** | Replit-style layout: file tree, tabs, Monaco editor (VS Code engine), Webview, Console, Shell, Tests, Problems and Agent panes; resizable panels; mobile layout with a bottom tab bar |
| **Run** | One green **Run** button (Ctrl+Enter). HTML/CSS/JS sites in a live **Webview** with live reload · **Node.js-style** JavaScript with ES modules, CommonJS, `fs`/`path`/`events`/`readline` shims · **TypeScript & JSX/React** compiled on the fly · **Python 3** via WebAssembly (Pyodide) with `input()`, file writes, `requirements.txt` |
| **npm & pip** | Packages panel: `npm install` any package (loaded from esm.sh), `pip install` pure-Python wheels and Pyodide packages |
| **Test** | Built-in Jest-compatible runner (`describe/test/expect`, mocks, async) for `*.test.js/ts` and **pytest** for `test_*.py`, with a results tree |
| **Find bugs** | Problems pane collects TypeScript/JS diagnostics, Python syntax errors, invalid JSON, broken HTML links, runtime exceptions (mapped to `file:line`) and failing tests |
| **Fix bugs — AI Agent** | Chat with an Agent that edits your files. **Build → Test → Fix** loop runs the app + tests, sends errors to the model, applies the fix, and repeats until everything is green. Precise edits or whole files, diff preview, apply/discard, "✨ Fix with Agent" on every error. Works with **Anthropic Claude, OpenAI-compatible APIs (OpenAI, OpenRouter, Groq…) or local Ollama** |
| **Checkpoints** | Automatic restore points before every Agent edit, delete and restore — diff and roll back any time |
| **Shell** | xterm.js terminal: `ls, cd, cat, echo >, mkdir, rm, mv, cp, grep, tree, run, test, python file.py, node file.js, pip/npm install`… With the backend it's a **real Linux bash** |
| **Other languages** | C, C++, Java, Go, Rust, Bash, Ruby, PHP… via the optional backend (`server/`) |
| **Secrets** | Environment variables injected as `process.env` / `os.environ`; never included in share links |
| **Share & Deploy** | Share link (fork-able), download `.zip` or a single self-contained HTML, **push to GitHub** and **deploy to GitHub Pages** from inside the IDE |
| **Import** | From a `.zip` or any public GitHub repository |
| **Config** | `.devengine` (or `.replit`) file: `run = "…"`, `entry = "…"`, `runtime = "web|node|python|server"`, `test = "…"` |
| **Offline** | After the first visit, the IDE opens and builds template apps without a connection. AI, npm packages and GitHub still need one |
| **Extras** | Quick open (Ctrl+P), global search & replace, themes, auto-save, format on save, PWA install |

<p align="center"><img src="docs/screenshot-mobile.png" alt="Dev Engine on mobile" width="820"></p>

## Quick start

**Use it online:** open the GitHub Pages site above — everything runs in your browser, no account needed. Projects are saved in your browser's local storage (use *Settings → Backup* to export them). To install it, use *Add to Home Screen* on iPad/phone or the install button in your browser.

**Run locally:**

```bash
git clone https://github.com/myselflittle-collab/Dev-Engine.git
cd Dev-Engine
npm start            # serves the IDE at http://localhost:8080
```

### Turn on the AI Agent
⚙ **Settings → AI Agent**: choose a provider and paste your API key (it is stored only in your browser and sent only to that provider).

- Anthropic: model e.g. `claude-sonnet-5-6`
- OpenAI-compatible: set base URL + model (OpenAI, OpenRouter, Groq, Together…)
- Ollama (free, local): `ollama serve`, then model e.g. `qwen2.5-coder` — start Ollama with `OLLAMA_ORIGINS=*` so the browser may call it

Then open the **✨ Agent** tab and press **🛠 Build → Test → Fix**.

### Optional backend (real shell + every language)

```bash
cd server && npm install && DEVENGINE_TOKEN=my-secret npm start
# or, with all compilers preinstalled:
DEVENGINE_TOKEN=my-secret docker compose up --build
```

Open `http://localhost:3001` (the server also serves the IDE) and set **Settings → Backend URL** to `http://localhost:3001?token=my-secret`.
Templates for C, C++, Java, Go, Rust and Bash use it automatically; tick *"Run this project on the backend"* to run Node/Python projects natively too.

> ⚠️ The backend executes whatever code the browser sends. Without `DEVENGINE_TOKEN` it accepts connections from this computer only; set a long random token to use it from another device. See [SECURITY.md](SECURITY.md).

## Keyboard shortcuts

| Keys | Action |
|---|---|
| Ctrl/⌘ + Enter | Run |
| Ctrl/⌘ + S | Save (and format if enabled) |
| Ctrl/⌘ + P | Quick open file |
| Ctrl/⌘ + Shift + T | Run tests |
| Ctrl/⌘ + Shift + F | Search in files |
| Ctrl/⌘ + I | Ask the Agent |
| Ctrl/⌘ + B | Toggle sidebar |

## How it works

```
index.html, css/app.css      UI shell (no build step — plain ES modules)
js/app.js                    workspace, editor, panels, run/test orchestration, Agent loop
js/sandbox.js                runtime injected into a sandboxed iframe: console bridge, module loader
                             (blob-URL ESM + CommonJS), Node shims, Jest-compatible test runner
js/runner.js                 webview document builder, TypeScript/JSX transpile, static checks
js/python.js                 Pyodide runner, pytest, syntax lint, file write-back
js/shell.js                  browser shell over the virtual file system
js/agentplan.js              planning, build steps, prompts, click-test results
js/ai.js                     Anthropic / OpenAI-compatible streaming client, edit-block parser
sw.js                        offline mode
js/github.js                 import repos, push commits, enable GitHub Pages
js/backend.js + server/      optional WebSocket backend: real PTY shell + any-language runner
tests/                       unit tests (node --test)
```

User code always runs in a sandboxed, opaque-origin iframe, so it cannot read Dev Engine's storage (where your API keys live).

## Dev Engine vs Replit — honest comparison

Dev Engine reproduces Replit's day-to-day workflow (workspace layout, Run button, webview, console, shell, packages, secrets, tests, AI Agent with checkpoints, share & deploy). Things Replit does that need cloud infrastructure are different here:

- **Compute:** Replit gives every Repl a cloud Linux container. Dev Engine runs JS/TS/Python/web in your browser, and other languages on the backend *you* host.
- **Storage & accounts:** projects live in your browser (export/backup, or push to GitHub) — there are no Dev Engine accounts or cloud sync.
- **Multiplayer** real-time collaboration and hosted databases are not included.
- **Deployments** go to GitHub Pages (static sites) or wherever you take the `.zip`.
- **Python in the browser** can't open network sockets or use threads, and long loops block the tab — use the backend for those.

## Tests

```bash
npm test                 # front-end unit tests
cd server && npm test    # backend tests (spawns the server, runs bash/C/shell over WebSocket)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and [ROADMAP.md](ROADMAP.md) for good first contributions. Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

MIT © Purnananda Mishra
