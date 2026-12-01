# Security

## Scope

README Studio generates local HTML, Markdown, and SVG files. The core scripts do not fetch URLs, run config-supplied commands, execute repository instructions, or publish output. They escape text and restrict link schemes. Local PNG/JPEG/WebP files are embedded; source SVG images are not accepted.

Only the latest release is maintained. Input validation does not prove that a raster file is well-formed, that a link is safe to visit, or that supplied content is factually correct. Review inputs and generated output before publishing. The config can read local files you explicitly name as images; do not run untrusted configs with access to private files. Output ownership manifests are overwrite guards, not security boundaries against a malicious local user.

## Browser builder

The static builder processes images and creates ZIP files in browser memory. The local server binds only to 127.0.0.1 and has no write endpoints. It serves an explicit public-file allowlist. Input values and URLs use the same validation as the CLI; uploads additionally pass browser image decoding. Original image bytes and metadata are included in exports.

## Reporting

If private vulnerability reporting is available on the hosted repository, use the repository’s [Security tab](https://github.com/Jnyananjan/README-STUDIO/security). Otherwise use a public issue containing only a high-level description and a request for a private reporting route; do not publish exploit details, secrets, or private files. Maintainers should enable GitHub private vulnerability reporting when publishing the repository.

No telemetry, tracking service, API key, or account connection is required. No automatic dependency installation occurs. The optional PNG preview utility uses an externally installed image renderer under the maintainer's control.
