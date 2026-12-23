# What Dev Engine is, and where it is going

**Dev Engine is an open-source, Replit-style AI software engineer that runs in a browser tab.** You describe what you want. The Agent asks questions, plans, writes the code, runs it, tests it, and fixes what broke. You can read and change every line.

## Who it is for

- People whose only computer is a tablet, a phone or an old laptop
- Students and first-time builders who can't pay for a cloud IDE
- Developers who want an AI coding workspace they can inspect, self-host and connect to the model they choose

## Principles

1. **Runs on what you have.** No install and no build step. The core works on an iPad and, after the first visit, offline.
2. **Your code and keys stay yours.** Projects and API keys live in your browser. Keys go only to the provider you pick.
3. **Any model.** Claude, OpenAI-compatible APIs, or a local model through Ollama.
4. **Proof over promises.** The Agent runs the app and its tests before it says something works.
5. **Everything can be undone.** A checkpoint is saved before each Agent change.

## The engine

| Part | What it does | Status |
|---|---|---|
| Understand → ask → plan | Turns a request into questions and a plan you approve | ✅ Working |
| Build | Writes planned files in small steps, or precise edits to existing ones; can stop and resume | ✅ Working |
| Run | Web, JavaScript, TypeScript, React and Python in the browser | ✅ Working |
| Test | Jest-style and pytest runners, plus a click test that presses the buttons | ✅ Working |
| Fix | Repeats run → test → fix until green or the round limit | ✅ Working |
| Visual website editor | Tap-to-edit pages, animation, 3D, design assistant | ✅ Working |
| Other languages | C, C++, Java, Go, Rust and more on a backend you host | ✅ Working (self-hosted) |
| Offline use | Opens and builds template apps without a connection | ✅ Working |
| Large projects | Agent picks relevant files instead of sending everything | 🔜 Planned |
| Agent evaluation | Repeatable tasks that measure how often fixes succeed | 🔜 Planned |
| Real-time collaboration | Several people in one project | 💭 Under consideration |

See the [roadmap](../ROADMAP.md) for the order of work.
