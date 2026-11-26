# Licensing Policy (Owner Approved)

This repository uses an owner-approved dual-license structure separating executable reproduction code from research datasets, fixtures, charts, and written documentation.

## License Scopes

1. **Reproduction Source Code & Scripts (`*.mjs`, `package.json`) — [MIT License](./LICENSE)**
   - **Scope:** All Node.js / Playwright reproduction scripts and package configuration files authored for this repository (`research/png-straight-rgba/methodology/reproduce-pixel-diff.mjs`, `research/webp-avif-jpg/methodology/reproduce-study2.mjs`, and `package.json`).
   - **Terms:** Licensed under the standard MIT License in [`LICENSE`](./LICENSE).

2. **Research Datasets, Fixtures, Charts & Written Materials (`*.json`, `*.csv`, `*.png`, `*.jpg`, `*.svg`, `*.md`, `SHA256SUMS.txt`) — [CC BY 4.0](./LICENSE-CC-BY-4.0)**
   - **Scope:** All benchmark datasets, verification image fixtures, SHA-256 manifests, SVG charts, methodology write-ups, provenance records, and documentation in this repository.
   - **Terms:** Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0), with the complete official legal code in [`LICENSE-CC-BY-4.0`](./LICENSE-CC-BY-4.0).
   - **Attribution Requirement:** You must give appropriate credit by identifying **KBLimit Research Project** and linking to **https://kblimit.com/** (and the relevant canonical study URL where applicable; see [`CITATION.md`](./CITATION.md)).
   - **Modifications & Adaptations:** If you remix, transform, or build upon the datasets, fixtures, charts, or written materials, any modifications or adaptations must be appropriately identified (indicate if changes were made, without suggesting that KBLimit endorses you or your use).

## Third-Party Dependencies

Third-party npm dependencies referenced in `package.json` (`playwright-core` under Apache-2.0 and `upng-js` under MIT) retain their own respective upstream licenses and are not modified or re-licensed by this repository.
