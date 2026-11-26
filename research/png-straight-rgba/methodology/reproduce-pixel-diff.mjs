import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import UPNG from 'upng-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_PATH = path.resolve(__dirname, '../fixtures/kblimit-rgba-fidelity-fixture.png');
const EXPECTED_FIXTURE_SHA256 = 'c141c443751c6781f4cd5fa4a9b177620905c0ad337eaee00c082cd2b05839ef';

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('No Chromium/Chrome/Edge executable found. Set CHROME_PATH environment variable.');
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function buildExpectedRgba(width, height) {
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const mode = (x + y * 3) % 4;
      if (mode === 0) {
        rgba[idx] = (x * 7) & 255;
        rgba[idx + 1] = (y * 11) & 255;
        rgba[idx + 2] = ((x + y) * 5) & 255;
        rgba[idx + 3] = 255;
      } else if (mode === 1) {
        rgba[idx] = 199;
        rgba[idx + 1] = 83;
        rgba[idx + 2] = 41;
        rgba[idx + 3] = 128;
      } else if (mode === 2) {
        rgba[idx] = 213;
        rgba[idx + 1] = 147;
        rgba[idx + 2] = 91;
        rgba[idx + 3] = 17;
      } else {
        rgba[idx] = 213;
        rgba[idx + 1] = 77;
        rgba[idx + 2] = 149;
        rgba[idx + 3] = 0;
      }
    }
  }
  return rgba;
}

function compareAgainstExpected(pngBuffer, expectedRgba) {
  const decoded = UPNG.decode(pngBuffer);
  const actualRgba = Buffer.from(UPNG.toRGBA8(decoded)[0]);
  const counts = {
    opaque: { total: 0, diffs: 0 },
    midAlpha: { total: 0, diffs: 0 },
    lowAlpha: { total: 0, diffs: 0 },
    alphaZero: { total: 0, diffs: 0 },
    totalDiffs: 0,
  };
  for (let y = 0; y < decoded.height; y++) {
    for (let x = 0; x < decoded.width; x++) {
      const idx = (y * decoded.width + x) * 4;
      const mode = (x + y * 3) % 4;
      const bucket =
        mode === 0 ? counts.opaque : mode === 1 ? counts.midAlpha : mode === 2 ? counts.lowAlpha : counts.alphaZero;
      bucket.total += 1;
      const differs =
        actualRgba[idx] !== expectedRgba[idx] ||
        actualRgba[idx + 1] !== expectedRgba[idx + 1] ||
        actualRgba[idx + 2] !== expectedRgba[idx + 2] ||
        actualRgba[idx + 3] !== expectedRgba[idx + 3];
      if (differs) {
        bucket.diffs += 1;
        counts.totalDiffs += 1;
      }
    }
  }
  return counts;
}

async function main() {
  const fixtureBytes = fs.readFileSync(FIXTURE_PATH);
  const actualHash = sha256(fixtureBytes);
  if (actualHash !== EXPECTED_FIXTURE_SHA256) {
    throw new Error(`Fixture SHA-256 mismatch: expected ${EXPECTED_FIXTURE_SHA256}, got ${actualHash}`);
  }

  const decodedFixture = UPNG.decode(fixtureBytes);
  const expectedRgba = buildExpectedRgba(decodedFixture.width, decodedFixture.height);
  const decodedInputRgba = Buffer.from(UPNG.toRGBA8(decodedFixture)[0]);

  // 1. Straight-RGBA UPNG.js lossless pipeline (matches KBLimit Web Worker)
  const upngLosslessBuf = Buffer.from(UPNG.encode([decodedInputRgba.buffer], decodedFixture.width, decodedFixture.height, 0));
  const upngDiffs = compareAgainstExpected(upngLosslessBuf, expectedRgba);

  // 2. HTML5 Canvas 2D round-trip in headless Chromium
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({ headless: true, executablePath });
  const browserVersion = browser.version();
  let canvasPngBuf;
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const b64 = fixtureBytes.toString('base64');
    const outB64 = await page.evaluate(async (inputB64) => {
      const bin = atob(inputB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'image/png' });
      const bitmap = await createImageBitmap(blob);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const outBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const outBuf = new Uint8Array(await outBlob.arrayBuffer());
      let outBin = '';
      for (let i = 0; i < outBuf.length; i++) outBin += String.fromCharCode(outBuf[i]);
      return btoa(outBin);
    }, b64);
    canvasPngBuf = Buffer.from(outB64, 'base64');
  } finally {
    await browser.close();
  }

  const canvasDiffs = compareAgainstExpected(canvasPngBuf, expectedRgba);

  console.log(JSON.stringify({
    environment: {
      browser: `Headless Chromium ${browserVersion}`,
      os: `${os.platform()} ${os.release()} (${os.arch()})`,
      node: process.version,
    },
    fixture: {
      path: path.relative(process.cwd(), FIXTURE_PATH),
      bytes: fixtureBytes.length,
      sha256: actualHash,
    },
    straightRgbaUpngLossless: {
      outputBytes: upngLosslessBuf.length,
      outputSha256: sha256(upngLosslessBuf),
      diffs: upngDiffs,
    },
    canvas2dRoundTrip: {
      outputBytes: canvasPngBuf.length,
      outputSha256: sha256(canvasPngBuf),
      diffs: canvasDiffs,
    },
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
