# Reproduction Instructions

## Prerequisites

- **Node.js:** `v20+` (baseline measurements recorded on `v26.13.0`)
- **Browser Binary:** Local Google Chrome, Chromium, or Microsoft Edge installation
  - Baseline measurements were recorded on **Headless Chromium `158.0.8127.37`** on Windows x64 (`win32 10.0.26200`).
  - If your browser binary is in a non-default location, set `CHROME_PATH`:
    - **Windows PowerShell:** `$env:CHROME_PATH = "C:\Path\To\chrome.exe"`
    - **macOS/Linux:** `export CHROME_PATH="/path/to/chromium"`

## 1. Install Dependencies

From the repository root:

```bash
npm install
```

This installs `playwright-core` and `upng-js` locally (with zero external network requests during benchmark execution).

## 2. Verify Fixture Integrity (SHA-256)

**Study 1 fixture:**
- `research/png-straight-rgba/fixtures/kblimit-rgba-fidelity-fixture.png`:
  `c141c443751c6781f4cd5fa4a9b177620905c0ad337eaee00c082cd2b05839ef`

**Study 2 fixtures:**
- `research/webp-avif-jpg/datasets/fixtures/sample-photo.jpg`:
  `26603ae07fbba18197a7c596cff29896046dbf2ff28a749751b6cbc4fe502d5e`
- `research/webp-avif-jpg/datasets/fixtures/large-photo.jpg`:
  `a2b6e4b4aac9cec01948dc65c27d03183dc809cf645850acccd905ffb6510741`
- `research/webp-avif-jpg/datasets/fixtures/sample-alpha.png`:
  `f462a1191da6f0cd56507ca081ccf7f40d4317544c04795867a64156edd1271e`

## 3. Run Study 1 (PNG Straight-RGBA Pixel-Diff Benchmark)

```bash
npm run reproduce:study1
```

This script verifies the fixture SHA-256, runs the HTML5 Canvas 2D round-trip inside headless Chromium, runs the straight-RGBA `UPNG.js` encode/decode pipeline, and prints per-class pixel differences (`A=255`, `A=128`, `A=17`, `A=0`) and output SHA-256 hashes.

## 4. Run Study 2 (WebP vs. AVIF vs. JPG 72-Run Benchmark)

```bash
npm run reproduce:study2
```

This script loads the 3 disk fixtures plus 3 deterministic canvas-generated fixtures, probes `canvas.toBlob()` for `image/jpeg`, `image/webp`, and `image/avif` across quality levels `50`, `70`, `80`, and `90` with magic-byte MIME verification, and writes fresh JSON and CSV outputs into `test-results/study2/` without overwriting the archived `datasets/` files.

## Interpreting Differences on Other Machines

- **Encode/decode timings (`encodeTimeMs`, `decodeTimeMs`)** vary with CPU speed and thermal state.
- **Byte counts and AVIF support** depend on the Chromium/Chrome/Edge version and OS codec stack.
