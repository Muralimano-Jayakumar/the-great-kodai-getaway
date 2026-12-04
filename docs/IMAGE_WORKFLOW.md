# Image quality workflow

Every place in `data.js` must have a matching entry in `data/image-manifest.json` and a local raster asset. The manifest records meaningful alt text, provenance, license and (for AI-generated artwork) the prompt used to create it.

To add a destination: add its `photo` path in `data.js`, add the same display name and asset to the manifest, and record a useful alt text and license. Run `npm run audit:images`; it writes `artifacts/image-audit.json` and `artifacts/missing-image-prompts.md` and exits non-zero for missing or empty assets. Run `npm test` for smoke, image, interaction, responsive and reduced-motion checks.

The hero is an explicitly approved decorative illustration. Destination cards may not use emoji, generic symbols, external-only images or silent fallbacks. A missing card is rendered as a visible pending state in production and fails browser/CI validation.
