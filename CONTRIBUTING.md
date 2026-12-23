# Contributing to Dev Engine

Thank you for helping. Bug reports, templates, documentation and code are all welcome.

## Set up

You need Node.js 20 or newer. The front end has no dependencies and no build step.

```bash
git clone https://github.com/myselflittle-collab/Dev-Engine.git
cd Dev-Engine
npm start                              # http://localhost:8080
npm test                               # front-end tests
cd server && npm install && npm test   # backend tests
```

## Make a change

1. For anything large, open an issue first so we can agree on the approach.
2. Create a branch and keep the change to one topic.
3. Add a test for new behaviour or a fixed bug.
4. Run both test suites, and try the change on a phone-sized screen.
5. Open a pull request that says what changed and how you checked it.

## Good to know

- Plain ES modules only. Please don't add a framework or bundler.
- New files in `js/`, `css/` or `apps/` must also be listed in `sw.js`, or offline mode breaks. A test checks this.
- User code must run only in the sandboxed iframe (`js/sandbox.js`) or the backend, never in the main page.
- Pin exact versions of libraries loaded from a CDN.
- AI-assisted contributions are fine if you have read, understood and tested them.

"How it works" in the [README](README.md) describes each file. Please follow the [code of conduct](CODE_OF_CONDUCT.md).
