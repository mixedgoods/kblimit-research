# Study 2 — WebP vs. AVIF vs. JPG Browser-Native Benchmark (72 Runs)

- **Canonical Study Page:** https://kblimit.com/studies/webp-vs-avif-vs-jpg/
- **Generated Date:** `2026-11-25`
- **Methodology Version:** `1.0.0`
- **Browser & Software Scope:** Headless Chromium `158.0.8127.37` (`playwright-core ^1.65.1`), Windows (`win32 10.0.26200`, x64), Node.js `v26.13.0`

---

## Summary

Most image format benchmarks evaluate native C/Rust CLI encoders (`cjpeg`, `libwebp`, `libavif`/`svt-av1`). Client-side web apps that process images in the browser without uploading files depend instead on what HTML5 `canvas.toBlob()` implements.

In **Study #2**, **72 automated runs** (`6` image categories × `3` formats × `4` quality levels: `50`, `70`, `80`, `90`) were executed in **Headless Chromium `158.0.8127.37`** with binary magic-byte MIME verification on every output blob.

---

## Key Observations (Quality 80% Slice)

![Study 2 Quality 80% Comparison Chart](./charts/study2-webp-vs-jpg-q80-chart.svg)

| Image Category | Dimensions | Source Bytes | JPEG (q=80) | WebP (q=80) | Native AVIF (`canvas.toBlob`) | Transparency Behavior |
| :--- | :---: | ---: | :--- | :--- | :--- | :--- |
| **Photograph** (`sample-photo.jpg`) | `1600×1200` | `1,028,663` | `479,755 B` (`-53.4%` · `31.3 ms`) | `505,776 B` (`-50.8%` · `315.8 ms`) | Unsupported (`image/png` fallback) | Opaque |
| **High-Detail Photo** (`large-photo.jpg`) | `3600×2700` | `5,560,324` | `2,271,246 B` (`-59.2%` · `178.9 ms`) | `2,467,290 B` (`-55.6%` · `1,639.0 ms`) | Unsupported (`image/png` fallback) | Opaque |
| **Flat Illustration** | `1200×800` | `61,726` | `38,831 B` (`-37.1%` · `10.5 ms`) | `17,362 B` (`-71.9%` · `65.7 ms`) | Unsupported (`image/png` fallback) | Opaque |
| **Smooth Gradient** | `1280×720` | `1,063,272` | `19,434 B` (`-98.2%` · `10.2 ms`) | `7,858 B` (`-99.3%` · `67.9 ms`) | Unsupported (`image/png` fallback) | Opaque |
| **Text-Heavy UI Graphic** | `1200×800` | `134,020` | `123,013 B` (`-8.2%` · `10.5 ms`) | `81,354 B` (`-39.3%` · `82.4 ms`) | Unsupported (`image/png` fallback) | Opaque |
| **Transparent Graphic** (`sample-alpha.png`) | `1024×768` | `628,654` | `67,721 B` (`-89.2%` · `11.2 ms`) | `83,684 B` (`-86.7%` · `169.3 ms`) | Unsupported (`image/png` fallback) | **WebP kept alpha; JPEG flattened alpha** |

### Quality & File-Size Takeaways
1. **WebP excels on non-photographic graphics and UI assets:** At `q=80`, WebP was **55.3% smaller** than JPEG on flat illustrations (`17,362 B` vs. `38,831 B`), **59.6% smaller** on smooth gradients (`7,858 B` vs. `19,434 B`), and **33.9% smaller** on text-heavy UI graphics (`81,354 B` vs. `123,013 B`), while preserving alpha transparency on `sample-alpha.png`.
2. **Chromium's native JPEG encoder is 8×–10× faster on photographs:** At `q=80`, JPEG encoded `sample-photo.jpg` in `31.3 ms` vs. WebP's `315.8 ms`, and `large-photo.jpg` in `178.9 ms` vs. WebP's `1,639.0 ms`, with slightly smaller output sizes at the same numeric `0.8` quality setting.
3. **Native `canvas.toBlob('image/avif')` is unsupported:** In Chromium `158.0.8127.37`, requesting `image/avif` silently falls back to `image/png`. All 24 AVIF rows are recorded with `encoderSupported: false` and `null` metrics.

---

## Datasets, Fixtures & Charts

- **Full JSON Dataset (72 runs + fixture SHA-256 hashes):** [`datasets/kblimit-webp-avif-jpg-study-2026-11-25.json`](./datasets/kblimit-webp-avif-jpg-study-2026-11-25.json)
- **Full CSV Dataset (73 lines incl. header):** [`datasets/kblimit-webp-avif-jpg-study-2026-11-25.csv`](./datasets/kblimit-webp-avif-jpg-study-2026-11-25.csv)
- **Quality 80% Comparison SVG:** [`charts/study2-webp-vs-jpg-q80-chart.svg`](./charts/study2-webp-vs-jpg-q80-chart.svg)
- **Source Fixtures & SHA-256 Checksums:** [`datasets/fixtures/SHA256SUMS.txt`](./datasets/fixtures/SHA256SUMS.txt)

---

## Known Limitations

1. **Single Browser Engine & Machine:** Results reflect `canvas.toBlob()` in Headless Chromium `158.0.8127.37` on Windows x64. Gecko (Firefox), WebKit (Safari), and dedicated WASM/CLI encoders (`cjpeg`, `libwebp`, `libavif`/`svt-av1`) produce different byte sizes, timings, and AVIF support.
2. **No Perceptual Quality Normalization:** Numeric quality parameters (`50`, `70`, `80`, `90`) are not perceptually 1:1 across JPEG and WebP encoders (no SSIM/DSSIM/Butteraugli parity is claimed).
3. **JPEG Alpha Flattening:** JPEG does not support an alpha channel; transparent pixels in `sample-alpha.png` are flattened onto an opaque background during JPEG encoding.

---

## Reproduce Locally

See [`methodology/METHODOLOGY.md`](./methodology/METHODOLOGY.md) and run:

```bash
npm install playwright-core
node research/webp-avif-jpg/methodology/reproduce-study2.mjs
```
