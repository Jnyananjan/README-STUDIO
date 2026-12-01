# Configuration reference

UTF-8 JSON with an optional BOM. The schema is `config.schema.json`; the CLI performs the final validation. Unknown fields are rejected. The visual builder creates this config for you.

## Profile and shared design

| Field | Required | Meaning |
| --- | --- | --- |
| `style` | No | `comic` (default), `blueprint`, or `minimal`. |
| `name` | Yes | Display name, 1–40 characters. |
| `username` | Yes | GitHub-style handle, 1–39 characters. Not checked against GitHub. |
| `headline` | Yes | Introduction, 1–85 characters. |
| `portrait` | No | Local raster path, relative to this config. No default portrait or illustration. |
| `seriesLabel` | No | Project-strip text, up to 48 characters. Default: `FEATURED PROJECTS`. |
| `showNumbers` | No | Boolean, default `true`. |
| `colors` | No | Global palette overrides. Six-digit hex values only. |
| `projects` | Yes | One to eight project objects. |
| `hero` | No | `{ enabled, eyebrow, showUsername, url }`. Defaults enabled; URL optional. Eyebrow up to 48 characters. |
| `moreProjects` | No | `{ enabled, title, subtitle, label, url }`. Details below. |
| `footer` | No | `{ enabled, text, url }`. Message up to 100 characters; URL may use `mailto:`. |
| `credit` | No | Legacy footer-name shortcut, up to 40 characters. Prefer `footer.text`. |

The `colors` keys are `paper`, `ink`, `muted`, `accent`, `accentInk`, `art`, `artInk`, and `secondary`. Every component uses the same merged palette. The web editor exposes a color picker and hex input for each role, plus a reset button. Switching styles resets the colors to that style's palette while retaining content. Arbitrary custom color choices can reduce contrast; inspect the result.

`hero.enabled`, `moreProjects.enabled`, and `footer.enabled` can each hide that component. Disabled components are omitted from both the README and SVG export. Leave an optional destination empty for a non-clickable card. A card's visible button is hidden when it has no destination. Each linked image has exactly one destination.

## Project

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | Yes | Unique lowercase slug up to 48 characters. Controls the asset filename. |
| `name` | Yes | Actual project name, 1–36 characters. |
| `description` | Yes | One concrete sentence, 1–90 characters. |
| `category` | No | Up to 30 characters; empty is allowed. |
| `tags` | Yes | Zero to three labels, each 1–16 characters. |
| `url` | No | Absolute HTTP(S) destination. Omit or leave empty for an unlinked card. |
| `buttonLabel` | No | Up to 24 characters, default `Explore project`. Empty hides the button. |
| `showButton` | No | Boolean, default true. Hiding the button does not unlink the card. |
| `image` | No | Local PNG/JPEG/WebP path. Images are opt-in. |
| `imageFit` | No | `contain` (default) or `cover`. |
| `artwork` | No | `none` (default), `keypad`, `terminal`, `robot`, or `web`. Used only without an image. |
| `demo` | No | Boolean, default false; adds a visible DEMO label and alt-text disclosure. |

With no image or illustration, the text uses the full card width. Adding an image/illustration creates a left-side visual panel. Images override the optional illustration setting.

## View-more and footer

`moreProjects` fields: `enabled` (default true), `title` (up to 46 characters), `subtitle` (up to 80), `label` (up to 22), and optional `url`. The heading, description, button text, and destination are independently editable. The small button appears when a URL is supplied. No GitHub destination is inserted automatically.

`footer.text` controls the whole credit message; it is not restricted to a particular author's name or wording. `footer.url` may be HTTP(S) or `mailto:`. The footer is optional and uses the global colors.

The generated README contains only the enabled SVG cards. It has no automatic GitHub/portfolio navigation row or collapsible project directory. Names, descriptions, and tags remain in image alt text and SVG title/description elements.

## Browser preview versus export

New and unfinished cards appear immediately with neutral draft text. Invalid or partially typed URLs do not freeze the preview. Required missing content blocks downloading until completed; draft placeholders are not silently exported. The browser accepts `example.com/path` and adds `https://`; the CLI expects absolute URLs. Unsupported schemes remain rejected.

Focus a field to highlight its corresponding SVG area, or click a preview element in **Edit preview** mode to focus its field. **Test links** enables normal card navigation. Editor outlines are DOM overlays only and never included in SVG downloads. Inline preview SVGs have scoped IDs to avoid cross-card clipping collisions.

## Images

The CLI reads local image paths only, up to 2 MiB per source. The browser additionally decodes uploads before using them. Image bytes are embedded as base64; no remote image fetch occurs. SVG source images are rejected; provide a raster export instead. The generator checks signatures, not complete raster integrity, so inspect the output.

An embedded photo remains raster. Original bytes and metadata are preserved. Some external SVG renderers do not decode embedded WebP; PNG/JPEG provide broader compatibility. Optimize large images before embedding.

## Dimensions and CLI

Hero: 840 × 248 without a portrait, 840 × 280 with one. Project: 840 × 240. More-projects: 840 × 92. Footer: 840 × 68. Text sizes are estimated conservatively and long words wrap. Font fallback may change exact glyph metrics. SVG text scales on mobile rather than reflowing.

```sh
node scripts/validate.mjs --config profile.json
node scripts/generate.mjs --config profile.json --out output
node scripts/generate.mjs --config profile.json --out output --force
```

`--force` replaces only manifest-owned files and refuses unrelated collisions or output symlinks. Obsolete files are not deleted: use a fresh folder for a clean export. Validation/rendering finish before writes, but a disk error can still leave partial output. The CLI output manifest records filenames and SHA-256 checksums, not source paths.

## Migration from the early prototype

Remove the old top-level `links` field. There is no separate navigation row now. Use `hero.url`, project `url`, `moreProjects.url`, or `footer.url` for independently linked cards. Existing `artwork` values still work, but omitting `artwork` now means no illustration. Use `footer.text` for a fully custom footer.
