# Changelog

## 1.2.0 — 2026-12-24

### Fixed
- Websites are now designed by the connected AI from your description. Before, every request got one of 12 fixed templates. Without an AI, the template now follows your subject, colours, style and requested sections, and says it is a template.
- When an AI answer is cut off, the Agent asks for the rest. If the AI's allowance runs out, finished files are kept, the app is marked "not finished", and **Continue building** carries on with the same or another AI.
- Missing scripts, stylesheets and imported files now count as errors, so an incomplete app is no longer reported as passed.
- Usage-limit messages explain whose limit it is and what to do.
- Half-written code no longer appears in the chat.

### Changed
- Random stock photos were replaced with illustrations that match the subject.

## 1.1.0 — 2026-12-23

### Security
- Backend: without a token it now listens on this computer only and rejects connections from other websites. Before, any page open in your browser could connect and run commands.
- Backend: refuses to start on a network address without `DEVENGINE_TOKEN`. Docker Compose no longer has a default token.
- Backend: hidden files such as `.git` are no longer served, malformed URLs no longer crash the server, and the token is hidden from code you run.

### Added
- Agent can make precise edits instead of rewriting whole files. If an edit doesn't match, the file is left alone and the Agent asks for the full version.
- Offline mode: after the first visit, Dev Engine opens and builds template apps without a connection.
- App icons for iPad, iPhone and Android home screens.
- Contributor documents, roadmap and issue templates.

### Fixed
- Errors sent by Claude or other AI providers mid-answer are now shown instead of silently ignored.
- You are told when an AI answer was cut off by its length limit.

### Upgrading
If you use the backend from another device, set `DEVENGINE_TOKEN` before starting it.

## 1.0.0 — 2026-11-15
- First version: browser IDE, AI Agent, visual website builder, app templates and optional backend.
