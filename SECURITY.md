# Security

## Report a problem

Please don't publish details of a vulnerability in a public issue. If the repository's **Security** tab offers "Report a vulnerability", use that. Otherwise open an issue titled "Security contact request", without details, and the maintainer will arrange a private way to talk.

Fixes are made on the latest version only.

## How Dev Engine is protected

- **Code you run** executes in a sandboxed iframe with its own origin, so it can't read your projects, API keys or GitHub token.
- **API keys and the GitHub token** are kept, unencrypted, in this browser's local storage. Don't save them on a shared computer.
- **The Agent** sends your project's files and recent output to the AI provider you choose. Don't put secrets in project files.
- **The optional backend runs any command it is sent.** Without a token it accepts connections from this computer only. With `DEVENGINE_TOKEN` set, anyone who has the token can run commands, so use a long random value, HTTPS and preferably Docker.
