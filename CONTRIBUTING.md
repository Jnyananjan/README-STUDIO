# Contributing

Thanks for helping make profile READMEs more useful and expressive. Start with a [GitHub issue](https://github.com/Jnyananjan/README-STUDIO/issues/new/choose) for substantial new layouts; small fixes can go straight to a pull request.

## Local setup

Use Node.js 22 or newer. There are no runtime or test dependencies, so `npm install` is not required.

```sh
git clone https://github.com/Jnyananjan/README-STUDIO.git
cd README-STUDIO
npm run check
```

After changing rendering, run the example generation command, then open all three `examples/generated/<style>/preview.html` files. Review their narrow sections as well as full width. Keep fictional content visibly marked as demo. Update the schema, config reference, examples, and tests together when changing supported fields.

## Browser builder

Run `npm start` and test the form, all three styles, narrow preview, local image uploads, and the ZIP download. Validate the extracted ZIP with a standard archive tool. The shared modules must remain browser-safe: no Node imports or external runtime dependencies. Keep deployment manual-only unless the maintainer intentionally changes that policy.

## Preview artwork

The checked-in PNGs show real generated SVGs. The optional `scripts/render-previews.mjs` takes an absolute path to an installed `sharp` package. Install sharp in a separate scratch directory if you want to refresh the README thumbnails, then pass that package's path. This tool is not needed by end users.

```sh
node scripts/render-previews.mjs /absolute/path/to/node_modules/sharp
```

Re-render PNGs when a layout changes. Avoid including personal photographs, third-party logos, tracking pixels, or credentials in demo assets. Include source/permission information for any contributed third-party assets; the built-in examples are original vector shapes.

## Pull requests

Explain the user-visible problem, resulting behavior, and checks run. Include a screenshot for design changes. Favor short, reusable skill guidance and deterministic generator logic. Do not add automatic fetching or publishing without a clear separate design and explicit user control.

Contributions are licensed under the repository's MIT License. By submitting a contribution, you confirm you have the right to license it that way. Read the [code of conduct](./CODE_OF_CONDUCT.md) before participating. For security reports, follow [SECURITY.md](./SECURITY.md).
