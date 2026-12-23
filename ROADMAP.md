# Roadmap

Plans, not promises. Open an issue to suggest or claim something.

## Next
- [ ] Browser end-to-end tests in CI
- [ ] Agent picks relevant files for large projects (today it sends up to about 60,000 characters)
- [ ] Agent evaluation set: small broken projects with a measured fix rate per model
- [ ] Store projects in IndexedDB, to go beyond the localStorage size limit
- [ ] Warn before a GitHub push replaces files in an existing repository

## Later
- [ ] Accessibility review: keyboard use, screen readers, contrast
- [ ] Interface translations, starting with Hindi and Odia
- [ ] More app templates
- [ ] Self-hosted sync between devices

## Good first contributions
- Add an app template: a folder in `apps/`, an entry in `js/appgen.js`, and its files in `sw.js`
- Add unit tests for an app that has no `logic.test.js` yet, such as `converter` or `quiz`
- Add a website type in `js/sitegen.js`
