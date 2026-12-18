# Contributing to FootyFlow

1. Fork the repo and create a branch: `git checkout -b feat/my-change`.
2. `npm install`, then `npm test`. All tests must pass.
3. New parser formats need a test in `test/parser.test.js` with **fictional** example text.
4. Keep the rules:
   - never add commands that perform league actions (sign, release, transfer, register)
   - never log or store unrelated conversations
   - never commit real IDs or credentials
5. Open a pull request describing what changed and why.

Bug reports and feature requests: open a GitHub issue with the FootyFlow version (`/version`), what you expected and what happened. Remove any IDs you don't want public.

Release process: update `CHANGELOG.md` and the version in `package.json` and `src/pipeline.js`, tag `vX.Y.Z`, then create a GitHub release with the source ZIP and its SHA-256.
