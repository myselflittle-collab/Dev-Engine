# Changelog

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
