# Study 1 — PNG Straight-RGBA Transparency vs. HTML5 Canvas 2D

- **Canonical Guide:** https://kblimit.com/guides/png-transparency-and-canvas-alpha/
- **Interactive Benchmark Lab:** https://kblimit.com/benchmarks/
- **Measured Date:** `2026-11-24`
- **Browser & Software Scope:** Headless Chromium `158.0.8127.37` (`playwright-core ^1.65.1`), Windows (`win32 10.0.26200`, x64), Node.js `v26.13.0`, `upng-js ^2.1.0`, `pako ^2.1.0`

---

## Summary

Many client-side PNG compressors decode images onto an HTML5 `<canvas>` 2D context (`CanvasRenderingContext2D`) and export via `canvas.toBlob('image/png')`. Because Canvas 2D stores pixels internally as **premultiplied alpha**, round-tripping straight-alpha PNG pixels through Canvas 2D introduces integer quantization drift on semi-transparent pixels and zeroes out RGB channels on fully transparent pixels (`A = 0`).

Using a deterministic `128 × 128` 32-bit RGBA verification fixture (`16,384` pixels) in **Headless Chromium `158.0.8127.37`**:
- **Standard HTML5 Canvas 2D round-trip** altered **12,288 / 16,384 pixels (75.00%)** (`29,851` bytes output).
- **KBLimit Lossless PNG (`UPNG.js` Web Worker)** altered **0 / 16,384 pixels (0.00%)** while compressing the fixture to **`14,777` bytes (`-77.52%`)**.

---

## Downloadable Fixture & SHA-256 Verification

- **Fixture File:** [`fixtures/kblimit-rgba-fidelity-fixture.png`](./fixtures/kblimit-rgba-fidelity-fixture.png)
- **Checksums:** [`fixtures/SHA256SUMS.txt`](./fixtures/SHA256SUMS.txt)
- **Dimensions:** `128 × 128` px (`16,384` pixels, uncompressed 32-bit RGBA PNG)
- **Size:** `65,737` bytes
- **SHA-256:** `c141c443751c6781f4cd5fa4a9b177620905c0ad337eaee00c082cd2b05839ef`

Verify locally:

```bash
sha256sum research/png-straight-rgba/fixtures/kblimit-rgba-fidelity-fixture.png
```

On Windows PowerShell:

```powershell
Get-FileHash -Algorithm SHA256 .\research\png-straight-rgba\fixtures\kblimit-rgba-fidelity-fixture.png
```

---

## Reproducible Pixel-Difference Benchmark (`16,384` Pixels)

| Alpha Class | Pixels | Original Straight RGBA | KBLimit Lossless (`UPNG.js` Worker) | HTML5 Canvas 2D Round-Trip | Canvas 2D Diffs |
| :--- | ---: | :--- | :--- | :--- | ---: |
| Fully Opaque (`A = 255`) | 4,096 | Deterministic RGB gradient, `A = 255` | Identical (`0` diffs) | Identical (`0` diffs) | `0 / 4,096` |
| Mid-Alpha (`A = 128`) | 4,096 | `[199, 83, 41, 128]` | `[199, 83, 41, 128]` | `[199, 84, 42, 128]` | `4,096 / 4,096` |
| Low-Alpha (`A = 17`) | 4,096 | `[213, 147, 91, 17]` | `[213, 147, 91, 17]` | `[210, 150, 90, 17]` | `4,096 / 4,096` |
| Transparent Non-Zero RGB (`A = 0`) | 4,096 | `[213, 77, 149, 0]` | `[213, 77, 149, 0]` | `[0, 0, 0, 0]` | `4,096 / 4,096` |
| **Total** | **16,384** | — | **`0 / 16,384` diffs (`14,777 B`)** | **`12,288 / 16,384` diffs (`29,851 B`)** | **75.00% altered** |

### Output Checksums & Reference Mode

| Pipeline | Output Bytes | Size Change | Output SHA-256 |
| :--- | ---: | ---: | :--- |
| **KBLimit Lossless PNG (`UPNG.js` Web Worker)** | `14,777` | `-77.52%` | `3cc2797f6a4cbb9c58155403bd450a4e46373b7fce6a02a0d2199e568e7acf58` |
| **Standard HTML5 Canvas 2D (`drawImage` -> `toBlob`)** | `29,851` | `-54.59%` | `757fedd40b9e1e209289eec4f63ebf1d70bcfc9d5f11f495604d4b5b825cd2a8` |
| **KBLimit Lossy Palette (128-color default, reference)** | `3,659` | `-94.43%` | `f4a94a41ff086657d9583ead19f047842ddbbc5bbe2b76a13e30160906c23bcf` |

---

## Results & Architecture Diagram

- **Architecture Comparison SVG:** [`results/png-straight-rgba-vs-canvas-alpha.svg`](./results/png-straight-rgba-vs-canvas-alpha.svg)
- **Full Benchmark JSON (Study 1 + 12 Exact-KB Runs):** [`results/kblimit-benchmarks-2026-11-24.json`](./results/kblimit-benchmarks-2026-11-24.json)
- **Exact-KB Companion CSV (12 Runs):** [`results/kblimit-exact-kb-benchmarks-2026-11-24.csv`](./results/kblimit-exact-kb-benchmarks-2026-11-24.csv)

---

## Known Limitations

1. **Browser & OS Scope:** Measurements are strictly scoped to **Headless Chromium `158.0.8127.37`** on Windows (`win32 10.0.26200`, x64). Other browser engines (Gecko/Firefox, WebKit/Safari) or WebGL contexts configured with `UNPACK_PREMULTIPLY_ALPHA_WEBGL = false` can behave differently.
2. **Intentional Lossy Palette Mode:** When a user selects KBLimit's lossy palette quantization mode (`cnum > 0`, e.g., 128-color default) to hit strict KB caps, `A = 128` and `A = 17` visibility is preserved, while `A = 0` palette entries are zeroed (`f4a94a41...`).
3. **Byte-Exactness vs. Re-Encoding:** `UPNG.encode([rgba], w, h, 0)` preserves straight-RGBA pixel values bit-exactly (`0` pixel diffs), though container-level compression (`14,777 B` vs. uncompressed `65,737 B`) changes the compressed PNG file hash.

---

## Reproduce Locally

See [`methodology/METHODOLOGY.md`](./methodology/METHODOLOGY.md) and run:

```bash
npm install playwright-core upng-js
node research/png-straight-rgba/methodology/reproduce-pixel-diff.mjs
```
