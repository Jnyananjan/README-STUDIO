# Design guide

## Choose the visual language

- **Comic:** yellow edition strips, cream paper, red halftone art panels, black outlines and hard shadows. Best for expressive makers and side projects.
- **Blueprint:** deep teal, lime accents, technical grids and fine outlines. Best for engineering notebooks and embedded projects.
- **Minimal:** white space, restrained blue accents, soft corners and quiet typography. Best for a clean code-first introduction.

Use one style across a profile. The palette controls all four modules; built-in illustrations inherit its colors. Start with text-only cards and two to four projects, real project names, one short sentence, and up to three technology labels. Featured work should reflect the user's current purpose rather than arbitrary star counts.

## Preview and inspect

Open generated `preview.html` in a browser. It includes full-width output and a 375px-wide frame, with image width constrained to the available space. This is a local approximation, not a reproduction of GitHub's complete CSS pipeline. Also view the final README on GitHub before considering publication finished.

Horizontal cards retain their layout and shrink on mobile; text does not reflow. If the narrow view is too small, use fewer words, a shorter project name, and use meaningful alt text. For especially mobile-focused users, consider a portrait-card extension instead of promising CSS breakpoints that GitHub does not support.

Both light and dark GitHub themes must work. Each SVG paints its own card background; only its outer margin is transparent. Border and palette choices do not depend on GitHub's background. Empty padding is deliberate room for shadows, not an accidental paragraph gap. Do not promise seamless joins between separate images.

## Links and images

A README `<a><img></a>` links the whole card. The decorative button is a cue, not a second click target. No separate navigation row or project directory is generated. Optional header/footer destinations provide additional whole-card links.

When a user asks for an exact product image or portrait, embed the authorized original. A vector tracing is a separate operation with a different fidelity tradeoff. Do not describe raster embedding as true vectorization. No example photo or logo from the original author's profile is shipped in this repository.

## Adding a style

Add a complete palette to `styles/palettes.mjs`, expose it in `config.schema.json`, and update config validation if extra layout rules are introduced. The current validation derives allowed styles from the palette file. Extend the explicit example/test style lists, add a config, generate previews, and document its intended use. For a radically different layout, add a renderer rather than accumulating special-purpose user fields.
