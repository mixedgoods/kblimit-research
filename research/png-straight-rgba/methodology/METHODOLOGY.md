# Study 1 Methodology — PNG Straight-RGBA Transparency vs. HTML5 Canvas 2D

## 1. Research Question

When a 32-bit straight-alpha RGBA PNG is compressed or re-encoded in a web browser, how many pixels are altered by a standard HTML5 `CanvasRenderingContext2D` round-trip (`createImageBitmap` -> `drawImage` -> `canvas.toBlob('image/png')`) compared to decoding and re-encoding straight RGBA directly in a `UPNG.js` Web Worker?

## 2. Deterministic Test Fixture (`kblimit-rgba-fidelity-fixture.png`)

- **Dimensions:** `128 × 128` pixels (`16,384` total pixels)
- **Format:** Uncompressed (`deflate` level `0`) 32-bit RGBA PNG (`colorType = 6`, `bitDepth = 8`)
- **File Size:** `65,737` bytes
- **SHA-256:** `c141c443751c6781f4cd5fa4a9b177620905c0ad337eaee00c082cd2b05839ef`
- **Pixel Assignment Formula:** For each `(x, y)` in `0..127`:
  `mode = (x + y * 3) % 4`, producing exactly `4,096` pixels in each of four alpha classes:
  - `mode === 0`: Fully Opaque (`A = 255`), `R = (x * 7) & 255`, `G = (y * 11) & 255`, `B = ((x + y) * 5) & 255`
  - `mode === 1`: Mid-Alpha (`A = 128`), constant `[199, 83, 41, 128]`
  - `mode === 2`: Low-Alpha (`A = 17`), constant `[213, 147, 91, 17]`
  - `mode === 3`: Transparent Non-Zero RGB (`A = 0`), constant `[213, 77, 149, 0]`

## 3. Test Environment (Verified Baseline)

- **Measured Date:** `2026-11-24`
- **Browser Engine:** Headless Chromium `158.0.8127.37` (`playwright-core ^1.65.1`)
- **Operating System:** Windows (`win32 10.0.26200`, `x64`)
- **Node.js Runtime:** `v26.13.0`
- **PNG Codec Libraries:** `upng-js ^2.1.0`, `pako ^2.1.0`

## 4. Execution Pipelines Compared

1. **KBLimit Lossless PNG (`UPNG.js` Web Worker):**
   - Reads the raw PNG `ArrayBuffer` without touching `HTMLImageElement` or `CanvasRenderingContext2D`.
   - Decodes straight RGBA via `UPNG.decode()` and `UPNG.toRGBA8()`.
   - Re-encodes lossless straight RGBA via `UPNG.encode([rgba], 128, 128, 0)` inside an isolated Web Worker.
2. **Standard HTML5 Canvas 2D Round-Trip:**
   - Decodes the same fixture bytes via `createImageBitmap(blob)`.
   - Draws onto an offscreen `<canvas width="128" height="128">` via `ctx.drawImage(bitmap, 0, 0)`.
   - Exports via `canvas.toBlob(resolve, 'image/png')`.
3. **KBLimit Lossy Palette (128-color default, reference only):**
   - Calls `UPNG.encode([rgba], 128, 128, 128)` to illustrate intentional lossy palette quantization behavior.

## 5. Independent Pixel-Diff Verification

Both output PNG buffers are decoded independently in Node.js using `UPNG.decode()` + `UPNG.toRGBA8()` and compared byte-for-byte (`R`, `G`, `B`, `A`) against the ground-truth `16,384 × 4` byte buffer. A pixel is counted as altered if any of its four channels (`R`, `G`, `B`, or `A`) differs from the source.

## 6. Reproducing Locally

See [`reproduce-pixel-diff.mjs`](./reproduce-pixel-diff.mjs) in this directory:

```bash
npm install playwright-core upng-js
node research/png-straight-rgba/methodology/reproduce-pixel-diff.mjs
```

Set `CHROME_PATH` if your Chromium, Chrome, or Edge binary is installed in a non-default location.
