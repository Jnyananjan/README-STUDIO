<!-- README Studio | Maintainer: Jnyananjan Sarkar | Source: https://github.com/Jnyananjan/README-STUDIO -->

<p align="center">
<img src="./docs/previews/banner.svg" width="840" alt="README Studio — your work, with personality. An open-source skill and SVG generator for GitHub READMEs.">
</p>

<p align="center">
<strong>Give your agent the repo. Answer a few questions. Get your README.</strong><br>
A browser builder, agent skill, and offline SVG generator by <a href="https://github.com/jnyananjan">Jnyananjan Sarkar</a>.
</p>

<p align="center">
<a href="#choose-your-style">Explore styles</a> · <a href="#let-your-agent-do-it">Use your agent</a> · <a href="#try-it-in-a-minute">Visual builder</a> · <a href="#use-it-as-an-agent-skill">Install the skill</a> · <a href="./CONTRIBUTING.md">Contribute</a>
</p>

---

## Create a GitHub profile README

README Studio builds a coordinated GitHub profile: a banner, independently linked project cards, a more-projects strip, and a quiet footer. Give this repository to your coding agent and let it interview you and make the files. Prefer a hands-on approach? The HTML builder provides a form, live preview, and ZIP download. Neither path requires manual JSON editing or a vendor-specific skill installation.

**No API key. No runtime dependencies. No tracking. No automatic publishing.**

## Watch the browser builder

Add your profile and projects, switch between Comic, Blueprint, and Minimal, then download `README.md` and its SVG assets in one ZIP.

<p align="center">
  <img src="./docs/previews/README-Studio-demo.gif" width="840" alt="README Studio demo: edit a GitHub profile, add a project, preview three styles, and download the ZIP." />
</p>

## Let your agent do it

**For people who want help with the whole process.** Copy this prompt into a coding agent with access to files and a terminal.

```text
Use README Studio from https://github.com/Jnyananjan/README-STUDIO.git to create my GitHub profile README.

Read README.md and START-HERE.md, then use SKILL.md for the generation workflow. Download or clone the repo into a new local folder if your tools allow it. Ask me a few questions at a time about my profile, style, featured projects, images, and links. Recommend choices when I am unsure, and do the setup and generation for me. Show me a preview and give me the finished README.md and SVG assets. Do not overwrite my existing profile or publish anything unless I ask.
```

Then just answer the questions. The agent handles the config, files, and generator, and helps you refine the preview. No separate skill installation is needed for this explicit prompt workflow.

Works with the tools available in your coding-agent host, whether you use Codex, Claude Code, Cursor, Antigravity, or an agent in VS Code. A chat-only model without file/terminal access cannot download and run the tool itself; use the browser builder in that case. No claim is made that all clients automatically load the same instruction files.

[Agent interview guide](./START-HERE.md) · [How the agent workflow works](./docs/agent-workflow.md)

## Choose your style

These are actual generator outputs, with original built-in vector artwork. All names and projects in the examples are fictional demo content; `example.com` links are intentional placeholders.

### 01 / Comic

Yellow edition strips, red halftone panels, cream paper, and hard shadows. Made for people who like their side projects to have personality.

[![Comic style: profile banner, demo project card, and view-all strip](./docs/previews/comic-collection.png)](./examples/generated/comic/README.md)

[See the generated README](./examples/generated/comic/README.md) · [Use this config](./examples/configs/comic.json)

### 02 / Blueprint

Deep teal, technical grids, lime accents, and fine outlines. A field notebook for builders who care about how things work.

[![Blueprint style: profile banner, demo project card, and view-all strip](./docs/previews/blueprint-collection.png)](./examples/generated/blueprint/README.md)

[See the generated README](./examples/generated/blueprint/README.md) · [Use this config](./examples/configs/blueprint.json)

### 03 / Minimal

White space, restrained blue accents, and soft corners. Let the project names and descriptions lead.

[![Minimal style: profile banner, demo project card, and view-all strip](./docs/previews/minimal-collection.png)](./examples/generated/minimal/README.md)

[See the generated README](./examples/generated/minimal/README.md) · [Use this config](./examples/configs/minimal.json)

## Try it in a minute

### Prefer a form? Use the visual builder

1. Start the builder locally using the commands below, or use a deployed copy.
2. Choose Comic, Blueprint, or Minimal.
3. Enter your name and projects; optionally choose images from your device.
4. Review the live preview, then click **Download ZIP** in the preview toolbar.
5. Extract the ZIP and copy `README.md` plus `assets/` into your GitHub profile repository.

No account, token, or package installation is needed by visitors. Image processing and ZIP creation happen entirely in the browser. The download also contains an editable `profile.json`, any uploaded originals, a preview page, and short setup instructions. The builder does not save your work between reloads, so download before closing it.

**This repository does not assume a hosted URL.** Maintainers can deploy the included static site on GitHub Pages or another static host. See [browser builder and hosting](./docs/browser-builder.md).

To try it locally, use **Node.js 22+** and run:

```sh
git clone https://github.com/Jnyananjan/README-STUDIO.git
cd README-STUDIO
npm start
```

Then open **http://127.0.0.1:8787**. Local hosting requires Node; people visiting the deployed website do not need it. Opening `index.html` directly through `file://` is not supported because the builder uses JavaScript modules.

### Optional: generate from JSON

```sh
node scripts/validate.mjs --config examples/configs/comic.json
node scripts/generate.mjs --config examples/configs/comic.json --out output
```

Open `output/preview.html` for full-width and narrow previews. Nothing is uploaded.

To personalize it, copy an example config into your own working folder and replace the fictional identity, project descriptions, and every placeholder URL. Image paths are relative to that config. Run the generator with your config's path.

```json
{
  "style": "comic",
  "name": "Alex Rivera",
  "username": "alex-rivera",
  "headline": "Building small tools with a little personality.",
  "projects": [
    {
      "id": "shortcut-lab",
      "name": "Shortcut Lab",
      "description": "A tiny control deck for everyday workflows.",
      "category": "Hardware / demo build",
      "tags": ["Microcontroller", "Desktop tools", "PCB design"],
      "artwork": "keypad",
      "url": "https://example.com/shortcut-lab",
      "demo": true
    }
  ],
  "moreProjects": {
    "label": "View all work",
    "url": "https://example.com/#projects"
  }
}
```

For a real project, replace the example content and set `demo` to `false` or omit it. To use a product photo or screenshot, add `"image": "./images/project.png"`. To use a portrait, add the top-level `"portrait": "./images/me.png"`. Do not paste these extra fields after the JSON object; put them inside the appropriate object.

[Full config reference](./references/config.md) · [JSON Schema for editor completion](./config.schema.json) · [Design guide](./references/design.md)

### What gets generated

```text
output/
├── README.md
├── preview.html
├── .readme-studio.json
└── assets/
    ├── hero.svg
    ├── project-shortcut-lab.svg
    ├── view-all.svg
    └── footer.svg
```

The README contains only the enabled SVG cards, with no automatic GitHub/portfolio link row or project directory. The browser starts with text-only cards and supports your own images. The CLI also offers opt-in built-in illustrations. The README uses relative image paths. Copy **both `README.md` and `assets/`** to your GitHub profile repository. A profile repository is public and has the same name as your GitHub username. Keep a backup of any existing README and review the result before committing. You do not need to publish the local preview page or generation manifest.

Use `--force` to refresh files in an existing generated output folder. It refuses unrelated colliding files and never deletes obsolete assets. Choose a fresh output folder for a clean export.

### Make every card yours

The editor exposes all visible text, destinations, optional imagery, button labels, and section visibility. A global palette changes colors across the whole README. Focus a field to highlight it in the preview, or click the preview in Edit mode to jump to that field. Switch to Test links to open destinations. New unfinished cards appear immediately; download validation is separate from draft previewing.

## Use it as an agent skill

This is optional; the copy-and-paste workflow above does not require it.

The repository root is the skill folder: `SKILL.md`, `agents/`, `scripts/`, `styles/`, and `references/` travel together. Copy the repository folder, excluding `.git`, into the skill directory supported by your assistant.

For Codex, use `$CODEX_HOME/skills/readme-studio`, or `~/.codex/skills/readme-studio` when `CODEX_HOME` is not set. Restart or refresh the client so it discovers the new skill. Installation paths differ for other assistants; consult the host's skill documentation.

Try a request like:

> Use $readme-studio to create my GitHub profile README. Use the Comic style, feature these three repositories, and use my portfolio for the more-projects link. Show me a preview before changing my profile files.

The skill helps with content selection, style choice, and review. Generation remains deterministic and local. It does not grant permission to push, upload, or overwrite an existing profile.

## Built for GitHub's actual constraints

| Capability | How it works |
| --- | --- |
| Independent project links | Each SVG is wrapped in its own README link. |
| Custom themes | The artwork carries the theme; no README CSS required. |
| Product photos and portraits | Local PNG/JPEG/WebP images are embedded into SVGs, up to 2 MiB per source. |
| Optional vector artwork | Choose none (default), keypad, terminal, robot, or web dashboard. |
| Accessible text alternative | Descriptive image alt text and SVG title/description elements. |
| Dark and light GitHub backgrounds | Cards paint their own backgrounds and use transparent outer margins. |
| Safe regeneration | Collision checks and a generated-file ownership manifest. |

**A few honest limits:** embedded photos remain raster, not vector paths. Images scale down on phones; their text does not reflow. Separate images may have small gaps. The local preview approximates GitHub, and link availability is not checked automatically. Keep copy short, inspect the narrow view, and check destinations before publishing.

## Develop and contribute

```sh
npm test
npm run examples
npm run check
```

No `npm install` is necessary for those commands. CI is configured for Node.js 22/24 on Windows and Linux. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for visual-review instructions and optional PNG preview rendering.

Style contributions are welcome. Add a palette, examples, previews, and tests; preserve readable text and independent links. Start with an issue for substantial layout changes.

[Contributing](./CONTRIBUTING.md) · [Code of conduct](./CODE_OF_CONDUCT.md) · [Security](./SECURITY.md) · [Changelog](./CHANGELOG.md)

## License and artwork

MIT licensed. The included templates, demo illustrations, and generated showcase previews are original project assets covered by [LICENSE](./LICENSE). The generator does not change the rights of images you supply; use only images you own or have permission to publish. No author's portrait, product photograph, or third-party logo is bundled in the examples.

---

<p align="center"><sub>Made with ♥ by <a href="https://github.com/Jnyananjan">Jnyananjan Sarkar</a> · <a href="https://github.com/Jnyananjan/README-STUDIO">Source repository</a></sub></p>
