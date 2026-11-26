# Browser-Local Image Encoding & PNG Transparency Research

Reproducible datasets, verification fixtures, and automated Chromium benchmarks examining browser-native image encoding (`canvas.toBlob`), PNG straight-RGBA alpha preservation, and WebP vs. AVIF vs. JPEG compression trade-offs.

Published for independent verification and technical citation by **[KBLimit](https://kblimit.com/)**.

---

## Research Studies

| Study | Focus | Key Finding (`Chromium 158.0.8127.37`) | Directory | Canonical Page |
| :--- | :--- | :--- | :--- | :--- |
| **Study 1: PNG Straight-RGBA Transparency** | HTML5 Canvas 2D premultiplied alpha vs. `UPNG.js` straight-RGBA Web Worker | Canvas 2D alters **12,288 / 16,384 pixels (75.00%)** on a deterministic RGBA fixture; straight-RGBA `UPNG.js` alters **0 / 16,384 pixels (0.00%)** (`14,777 B` vs. `29,851 B`) | [`research/png-straight-rgba/`](./research/png-straight-rgba/README.md) | [PNG Transparency Guide](https://kblimit.com/guides/png-transparency-and-canvas-alpha/) · [Benchmark Lab](https://kblimit.com/benchmarks/) |
| **Study 2: WebP vs. AVIF vs. JPG** | Browser-native `canvas.toBlob()` across 6 image categories × 3 formats × 4 quality levels (`72` runs) | WebP cuts illustration/gradient/UI sizes by 34%–60% vs. JPEG at `q=80` while keeping alpha; JPEG encodes photos 8×–10× faster; native `canvas.toBlob('image/avif')` falls back to `image/png` | [`research/webp-avif-jpg/`](./research/webp-avif-jpg/README.md) | [WebP vs. AVIF vs. JPG Study](https://kblimit.com/studies/webp-vs-avif-vs-jpg/) |

See [`RESEARCH_INDEX.md`](./RESEARCH_INDEX.md) for the complete file inventory.

---

## Test Environment & Scope

All baseline measurements were captured in **Headless Chromium `158.0.8127.37`** (`playwright-core ^1.65.1`) on Windows (`win32 10.0.26200`, x64) with **Node.js `v26.13.0`**.

Results characterize browser-native `canvas.toBlob()` and `UPNG.js` (`^2.1.0`) behavior under that exact environment. Other browser engines (Gecko/Firefox, WebKit/Safari), operating systems, or native CLI/WASM encoders (`cjpeg`, `libwebp`, `libavif`/`svt-av1`, `oxipng`) produce different byte sizes, timings, and codec support profiles.

---

## Quick Reproduction

```bash
npm install
npm run reproduce:study1
npm run reproduce:study2
```

Detailed prerequisites, SHA-256 verification commands, and environment overrides (`CHROME_PATH`) are documented in [`REPRODUCTION.md`](./REPRODUCTION.md).

---

## Provenance, Licensing & Citation

- **Asset Provenance:** [`PROVENANCE.md`](./PROVENANCE.md)
- **Citation & Attribution:** [`CITATION.md`](./CITATION.md)
- **Licenses:** [`LICENSE`](./LICENSE) (MIT for code) · [`LICENSE-CC-BY-4.0`](./LICENSE-CC-BY-4.0) (CC BY 4.0 for datasets, fixtures, charts & docs) · [`LICENSE_RECOMMENDATIONS.md`](./LICENSE_RECOMMENDATIONS.md)
