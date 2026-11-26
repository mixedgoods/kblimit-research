# Study 2 Methodology — WebP vs. AVIF vs. JPG Browser-Native Benchmark

## 1. Research Question

How do browser-native HTML5 `canvas.toBlob()` encoders for `image/jpeg`, `image/webp`, and `image/avif` compare in output file size, encoding latency, decoding latency, and alpha-channel preservation across distinct image categories?

## 2. Test Matrix (`72` Total Runs)

- **6 Image Categories:**
  1. `photo-1600x1200`: `sample-photo.jpg` (`1600 × 1200`, `1,028,663 B`, synthetic photograph)
  2. `photo-highdetail-4000x3000`: `large-photo.jpg` (`3600 × 2700`, `5,560,324 B`, synthetic 12MP photograph)
  3. `illustration-1200x800`: programmatic flat vector-style illustration (`1200 × 800`, `61,726 B` PNG)
  4. `gradient-1280x720`: programmatic smooth multi-stop linear/radial gradient (`1280 × 720`, `1,063,272 B` PNG)
  5. `text-ui-1200x800`: programmatic text-heavy UI graphic (`1200 × 800`, `134,020 B` PNG)
  6. `transparent-alpha-png`: `sample-alpha.png` (`1024 × 768`, `628,654 B`, RGBA graphic with transparency)
- **3 Target Formats:** `image/jpeg`, `image/webp`, `image/avif`
- **4 Quality Levels:** `50`, `70`, `80`, `90` (`0.5`, `0.7`, `0.8`, `0.9` passed to `canvas.toBlob(cb, mime, q)`)

## 3. Magic-Byte Verification

`Blob.type` is not trusted on its own. Every output blob is inspected at the binary header level:
- **JPEG:** starts with `FF D8 FF`
- **WebP:** starts with `RIFF` + `WEBP` at bytes `8..11`
- **AVIF:** contains `ftypavif` or `ftypavis` in the ISO BMFF `ftyp` box
- **PNG fallback:** starts with `89 50 4E 47`

When `canvas.toBlob('image/avif')` falls back to `image/png`, the script records `avifNativeCanvasEncodeSupported: false`, `avifProbeFallbackMime: "image/png"`, and marks all 24 AVIF runs with `encoderSupported: false` and `null` metrics.

## 4. Test Environment (Verified Baseline)

- **Generated Date:** `2026-11-25`
- **Methodology Version:** `1.0.0`
- **Browser Engine:** Headless Chromium `158.0.8127.37` (`playwright-core ^1.65.1`)
- **Operating System:** Windows (`win32 10.0.26200`, x64)
- **Node.js Runtime:** `v26.13.0`

## 5. Reproducing Locally

```bash
npm install playwright-core
node research/webp-avif-jpg/methodology/reproduce-study2.mjs
```

Output JSON and CSV files are written to `test-results/study2/` without overwriting the archived `datasets/` files.
