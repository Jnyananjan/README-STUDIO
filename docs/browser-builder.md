# Browser builder

## For visitors

Open a hosted copy, choose a style, replace the fictional demo details, add your projects and images, and download a ZIP. No GitHub account connection, API token, skill installation, or JSON editing is required. The app never fetches repositories or verifies external destinations automatically; paste the links you want visitors to open.

The ZIP contains:

- `README.md` and self-contained `assets/*.svg` for your profile.
- `preview.html` for reviewing the extracted files locally.
- `profile.json` and `images/` for optional CLI regeneration.
- `START-HERE.txt` with installation instructions.

Copy the README and assets into your public profile repository, named after your GitHub handle. Keep a backup of existing work. Review project links before committing. ZIP files use standard uncompressed storage; compress source photos if you want a smaller download.

## Privacy and limits

All form data and image bytes stay in browser memory until you download them. There is no server API, analytics, storage, account connection, or third-party request in the builder. External links are opened only when you click them. Reloading or closing the page loses unsaved edits; download before leaving. The app starts with clearly marked fictional demo content.

PNG, JPEG, and WebP uploads are decoded in the browser and limited to 2 MiB per file. Original bytes, including any metadata, are preserved in the download. Use images you have permission to publish. SVG photo embedding preserves raster detail, not editable vector shapes.

One to eight projects are supported. Descriptions and technology labels have length limits shared with the CLI. Cards scale rather than reflow on phones. A mobile-width preview and descriptive alt text help review readability. The ZIP download uses the browser's normal download behavior; on phones it may open a save/share flow.

## Run locally

Requires Node.js 22+. No installation command is necessary:

```sh
npm start
```

Open `http://127.0.0.1:8787`. The server binds to loopback only. Stop it with Ctrl+C. Use another `PORT` environment variable if needed. This server serves only the builder's public modules and README; it has no upload/write endpoints.

Do not open the builder via `file://`: browsers restrict module imports from local files. Generated `preview.html` files do work as ordinary local files after extraction.

## Publish the website

Publishing is optional and not performed by the generator or by installing the skill.

1. Push this repository to your own GitHub repository.
2. In repository Settings → Pages, choose **GitHub Actions** as the publishing source.
3. In Actions, manually run **Publish browser builder**.
4. Share the deployment URL reported by GitHub.

The workflow is manual-only and packages just `index.html`, `README.md`, `web/`, the browser-safe script modules, and the palette module. The browser-safe onboarding helper and copy-prompt UI are included. It works under a project subpath because assets and imports use relative paths. For forks, update the repository meta tag to point to your source repository. GitHub Pages availability depends on repository/account settings.

For another static host, publish those same files while keeping their relative directory structure. No build or server runtime is needed on the host. The root includes `index.html`, so a static host can also serve the repository directly if publishing its full source is acceptable.

## Shared implementation

The browser and CLI use `scripts/config.mjs` for normalization, `scripts/render.mjs` for artwork, and `styles/palettes.mjs` for styles. `scripts/shared.mjs` escapes text and restricts URLs. `scripts/onboarding.mjs` constructs a provider-neutral prompt for the user to copy into their own coding agent. `scripts/zip.mjs` implements a small standard ZIP writer with CRC-32. None imports Node APIs or loads external packages. File reading and writing remain in the CLI adapter.

## Agent-assisted alternative

Open **AI setup** in the header. Enter your GitHub username or profile URL and copy the personalized prompt. It includes your profile URL, the README Studio repository, and instructions for the coding agent to guide you through the questions in `START-HERE.md`. The builder uses its configured repository address, with GitHub Pages detection or a local-folder prompt as fallbacks.

Official hosting reference: [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Repository and Pages URLs are different addresses backed by the same repository.

## Editor controls

Cards start with text. Upload your own artwork in Project image. Plain text cards expand to use the full width. Add/remove/reorder cards, edit their copy and optional destinations, and customize button labels. All colors are controlled by one shared palette. Header, view-more, and footer each have visibility controls and editable copy/destinations.

New cards show draft text immediately, even before required fields are complete. Only the final download requires valid required content. Plain addresses such as `example.com/work` receive `https://` automatically. Edit mode highlights the field being edited and lets you select fields through the preview; Test links enables normal navigation. Highlights are not exported. The generated README has no automatic navigation links or project directory.

## Workspace layout

On desktop, settings and live preview sit side by side. The Profile, Projects, Style, and Finishing links jump within the same settings column. Each project expands individually, and optional controls open on demand.

On a phone, use **Show preview** and **Back to editor** to switch views. Tap an editable part of the preview to open its field. On desktop, hovering shows which field a click will open.

The header holds **AI setup** and **Help**, which includes a formatted guide. The preview toolbar groups the width controls, Edit / Test links, and **Download ZIP**. Start fresh asks before clearing your draft.
