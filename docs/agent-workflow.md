# Let your agent do it

This path is for people who want help deciding what to include and do not want to edit JSON, install a skill, or work on SVG markup themselves.

## What the user does

1. Copy the prompt from `START-HERE.md` or the website's **Let your agent do it** panel.
2. Include the real README Studio GitHub repository URL.
3. Paste it into their tool-enabled coding assistant.
4. Answer a few questions about their identity, style, projects, images, and links.
5. Review the preview and receive their own README and SVGs.

They do not need to install a vendor-specific skill first. A bare repository link alone does not reliably tell an agent what to do; use the short explicit prompt.

## What the agent does

The agent reads the guide, downloads or clones the exact supplied repository if permitted, checks Node.js, conducts the interview, creates a config, runs validation/generation, and returns the output. The assistant can propose project descriptions and style choices using user-authorized sources. Images are optional. It should operate the tools for the user rather than expose implementation details as required steps.

`START-HERE.md` is the common entry point. `AGENTS.md` routes supporting agents to it; `CLAUDE.md` supplies a short Claude-oriented pointer. Other clients can use the same explicit prompt. Automatic instruction discovery differs across products, so support is defined by tool capabilities rather than a claim that every vendor loads the same file automatically.

## Requirements and boundaries

The user's assistant needs repository-reading or download access, filesystem tools, and a Node.js runtime to generate files locally. Approval prompts belong to the host; they cannot be bypassed by a downloaded guide. If the client has no terminal or filesystem tools, it should explain that and offer the static builder instead. Any model-provider charges are between the user and their chosen provider; README Studio does not call an AI API.

This is an agent-guided workflow, not an AI chatbot embedded in the website. The static HTML page creates a prompt for copying and offers a separate manual builder. It does not send the user's data to an AI provider or execute an agent remotely.

## Same repository, two addresses

- **Repository URL:** `https://github.com/Jnyananjan/README-STUDIO` — source, docs, and guide for the agent.
- **Website URL:** `https://jnyananjan.github.io/README-STUDIO/` — the HTML page and browser builder after Pages deployment.

Both come from the same repository. GitHub's ordinary repository URL displays source/README; it does not execute `index.html` as a website. Enable GitHub Pages using the existing manual workflow to serve the static site. See `docs/browser-builder.md` for deployment steps.

The builder includes the source repository URL in its personalized prompts. Forks can update the repository meta tag in the builder HTML.
