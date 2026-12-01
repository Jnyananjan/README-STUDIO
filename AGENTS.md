# Agent entry points

- When the user asks you to make their GitHub profile README, read `START-HERE.md`, then follow `SKILL.md`. Conduct the short interview and operate the generator for them.
- When the user asks you to develop or review README Studio itself, follow their engineering task and `CONTRIBUTING.md`; do not start the profile interview.
- Keep browser and CLI validation/rendering shared. The web UI is static HTML/CSS/JavaScript and must work under a GitHub Pages project subpath.
- Do not add a hosted AI service or require a provider token for the builder. The onboarding prompt is copied into the user's own agent; the site does not run or connect to that agent.
- Run `npm run check` after behavior changes. Review desktop/narrow visuals after layout changes.
