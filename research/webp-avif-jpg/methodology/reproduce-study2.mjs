import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(process.cwd(), 'test-results/study2');
const SAMPLES_DIR = path.resolve(__dirname, '../datasets/fixtures');
fs.mkdirSync(DATA_DIR, { recursive: true });

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No local Chromium/Chrome/Edge executable found.');
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function main() {
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({ headless: true, executablePath });
  const browserVersion = browser.version();
  const context = await browser.newContext();
  const page = await context.newPage();

  // Load real existing fixtures as base64 data URLs + generate 4 deterministic synthetic fixtures in-browser
  const realPhotoBuf = fs.readFileSync(path.join(SAMPLES_DIR, 'sample-photo.jpg'));
  const largePhotoBuf = fs.readFileSync(path.join(SAMPLES_DIR, 'large-photo.jpg'));
  const alphaPngBuf = fs.readFileSync(path.join(SAMPLES_DIR, 'sample-alpha.png'));

  const result = await page.evaluate(
    async ({ realPhotoB64, largePhotoB64, alphaPngB64 }) => {
      function b64ToBytes(b64) {
        const bin = atob(b64);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
        return out;
      }

      async function bytesToCanvas(bytes, mime) {
        const blob = new Blob([bytes], { type: mime });
        const url = URL.createObjectURL(blob);
        try {
          const img = await new Promise((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = reject;
            el.src = url;
          });
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          return c;
        } finally {
          URL.revokeObjectURL(url);
        }
      }

      function createGradientCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        const g1 = ctx.createLinearGradient(0, 0, w, h);
        g1.addColorStop(0, '#0f172a');
        g1.addColorStop(0.35, '#1d4ed8');
        g1.addColorStop(0.7, '#06b6d4');
        g1.addColorStop(1, '#f8fafc');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);
        const g2 = ctx.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, w * 0.45);
        g2.addColorStop(0, 'rgba(251, 191, 36, 0.75)');
        g2.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);
        return c;
      }

      function createIllustrationCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        const colors = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];
        for (let i = 0; i < 18; i += 1) {
          ctx.fillStyle = colors[i % colors.length];
          ctx.beginPath();
          const x = ((i * 137) % (w - 140)) + 70;
          const y = ((i * 97) % (h - 140)) + 70;
          const r = 28 + (i % 5) * 18;
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        for (let i = 0; i < 10; i += 1) {
          ctx.strokeRect(40 + i * 90, 40 + (i % 3) * 160, 120, 90);
        }
        return c;
      }

      function createTextGraphicCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, 86);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText('KBLimit Format Benchmark: Sharp Text & UI Grid', 32, 54);
        ctx.fillStyle = '#1e293b';
        ctx.font = '18px monospace';
        const lines = [
          'HTTP/2 200 OK | Content-Type: image/webp | Cache-Control: immutable',
          'Exact-KB Ceiling: 100 KB (102,400 binary bytes vs 100,000 decimal bytes)',
          'Sub-pixel antialiasing test: 0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ',
          'Chroma subsampling (4:2:0) often produces ringing around sharp red/blue text.',
        ];
        for (let row = 0; row < 16; row += 1) {
          ctx.fillStyle = row % 2 === 0 ? '#0f172a' : '#2563eb';
          ctx.fillText(lines[row % lines.length], 32, 130 + row * 38);
        }
        return c;
      }

      async function canvasToBlob(canvas, mime, quality) {
        const t0 = performance.now();
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
        const encodeMs = Math.round((performance.now() - t0) * 100) / 100;
        const buf = new Uint8Array(await blob.arrayBuffer());
        // Check actual encoded format via magic bytes
        let actualMime = blob.type;
        if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) actualMime = 'image/png';
        else if (buf[0] === 0xff && buf[1] === 0xd8) actualMime = 'image/jpeg';
        else if (buf[0] === 0x52 && buf[1] === 0x49 && buf[8] === 0x57 && buf[9] === 0x45) actualMime = 'image/webp';
        else if (buf.length >= 12 && buf[4] === 0x66 && buf[5] === 0x74 && buf[6] === 0x79 && buf[7] === 0x70) {
          actualMime = 'image/avif';
        }

        // Measure decode time
        let decodeMs = null;
        let outWidth = null;
        let outHeight = null;
        let preservedTransparency = false;
        if (actualMime === mime) {
          const d0 = performance.now();
          const url = URL.createObjectURL(blob);
          try {
            const img = await new Promise((resolve, reject) => {
              const el = new Image();
              el.onload = () => resolve(el);
              el.onerror = reject;
              el.src = url;
            });
            decodeMs = Math.round((performance.now() - d0) * 100) / 100;
            outWidth = img.naturalWidth;
            outHeight = img.naturalHeight;
            // Sample corner pixel alpha
            const testC = document.createElement('canvas');
            testC.width = 4;
            testC.height = 4;
            const tctx = testC.getContext('2d');
            tctx.drawImage(img, 0, 0, 4, 4, 0, 0, 4, 4);
            const alpha = tctx.getImageData(0, 0, 1, 1).data[3];
            preservedTransparency = alpha < 255;
          } finally {
            URL.revokeObjectURL(url);
          }
        }

        return {
          supported: actualMime === mime,
          actualMime,
          bytes: buf.length,
          encodeMs,
          decodeMs,
          outWidth,
          outHeight,
          preservedTransparency,
        };
      }

      // Probe native browser AVIF encoding support
      const probeCanvas = document.createElement('canvas');
      probeCanvas.width = 16;
      probeCanvas.height = 16;
      const avifProbe = await canvasToBlob(probeCanvas, 'image/avif', 0.8);

      const fixtures = [
        {
          id: 'photo-1600x1200',
          name: 'sample-photo.jpg (Standard Photograph)',
          category: 'Photograph',
          hasTransparency: false,
          canvas: await bytesToCanvas(b64ToBytes(realPhotoB64), 'image/jpeg'),
          originalBytes: b64ToBytes(realPhotoB64).length,
          sourceFormat: 'JPG',
        },
        {
          id: 'photo-highdetail-4000x3000',
          name: 'large-photo.jpg (High-Detail 12MP Photograph)',
          category: 'High-Detail Photograph',
          hasTransparency: false,
          canvas: await bytesToCanvas(b64ToBytes(largePhotoB64), 'image/jpeg'),
          originalBytes: b64ToBytes(largePhotoB64).length,
          sourceFormat: 'JPG',
        },
        {
          id: 'illustration-1200x800',
          name: 'synthetic-illustration-1200x800.png (Flat Vector-Style Illustration)',
          category: 'Illustration',
          hasTransparency: false,
          canvas: createIllustrationCanvas(1200, 800),
          originalBytes: 0,
          sourceFormat: 'PNG',
        },
        {
          id: 'gradient-1280x720',
          name: 'synthetic-gradient-1280x720.png (Smooth Multi-Stop Gradient)',
          category: 'Gradient',
          hasTransparency: false,
          canvas: createGradientCanvas(1280, 720),
          originalBytes: 0,
          sourceFormat: 'PNG',
        },
        {
          id: 'text-ui-1200x800',
          name: 'synthetic-text-ui-1200x800.png (Text-Heavy UI Graphic)',
          category: 'Text-Heavy Graphic',
          hasTransparency: false,
          canvas: createTextGraphicCanvas(1200, 800),
          originalBytes: 0,
          sourceFormat: 'PNG',
        },
        {
          id: 'transparent-alpha-png',
          name: 'sample-alpha.png (Transparent Graphic with Alpha Channel)',
          category: 'Transparent Graphic',
          hasTransparency: true,
          canvas: await bytesToCanvas(b64ToBytes(alphaPngB64), 'image/png'),
          originalBytes: b64ToBytes(alphaPngB64).length,
          sourceFormat: 'PNG',
        },
      ];

      // Measure lossless PNG baseline bytes for synthetic fixtures
      for (const f of fixtures) {
        if (f.originalBytes === 0) {
          const pngRes = await canvasToBlob(f.canvas, 'image/png');
          f.originalBytes = pngRes.bytes;
        }
      }

      const qualities = [0.5, 0.7, 0.8, 0.9];
      const formats = [
        { key: 'jpg', mime: 'image/jpeg', label: 'JPEG' },
        { key: 'webp', mime: 'image/webp', label: 'WebP' },
        { key: 'avif', mime: 'image/avif', label: 'AVIF' },
      ];

      const runs = [];
      for (const f of fixtures) {
        for (const fmt of formats) {
          for (const q of qualities) {
            const res = await canvasToBlob(f.canvas, fmt.mime, q);
            const compressionPct = res.supported
              ? Math.round(((f.originalBytes - res.bytes) / f.originalBytes) * 1000) / 10
              : null;
            runs.push({
              fixtureId: f.id,
              fixtureName: f.name,
              category: f.category,
              hasTransparency: f.hasTransparency,
              sourceFormat: f.sourceFormat,
              origWidth: f.canvas.width,
              origHeight: f.canvas.height,
              originalBytes: f.originalBytes,
              outputFormat: fmt.label,
              quality: Math.round(q * 100),
              encoderSupported: res.supported,
              outputWidth: res.outWidth,
              outputHeight: res.outHeight,
              outputBytes: res.supported ? res.bytes : null,
              compressionPercent: compressionPct,
              encodeTimeMs: res.supported ? res.encodeMs : null,
              decodeTimeMs: res.supported ? res.decodeMs : null,
              transparencyPreserved: res.supported ? res.preservedTransparency : null,
            });
          }
        }
      }

      return {
        avifNativeCanvasEncodeSupported: avifProbe.supported,
        avifProbeActualMime: avifProbe.actualMime,
        fixtures: fixtures.map((f) => ({
          id: f.id,
          name: f.name,
          category: f.category,
          sourceFormat: f.sourceFormat,
          width: f.canvas.width,
          height: f.canvas.height,
          originalBytes: f.originalBytes,
          hasTransparency: f.hasTransparency,
        })),
        runs,
      };
    },
    {
      realPhotoB64: realPhotoBuf.toString('base64'),
      largePhotoB64: largePhotoBuf.toString('base64'),
      alphaPngB64: alphaPngBuf.toString('base64'),
    }
  );

  await browser.close();

  const generatedDate = '2026-11-25';
  const dataset = {
    schemaVersion: '2.0',
    studyId: 'kblimit-study-2-webp-vs-avif-vs-jpg',
    title: 'WebP vs. AVIF vs. JPG: Browser-Local Encoding Size, Speed & Transparency Study',
    methodologyVersion: '1.0.0',
    generatedDate,
    environment: {
      browser: `Headless Chromium ${browserVersion} (playwright-core)`,
      os: `${os.platform()} ${os.release()} (${os.arch()})`,
      node: process.version,
      avifNativeCanvasEncodeSupported: result.avifNativeCanvasEncodeSupported,
      avifProbeFallbackMime: result.avifProbeActualMime,
    },
    fixtureHashes: {
      'sample-photo.jpg': sha256(realPhotoBuf),
      'large-photo.jpg': sha256(largePhotoBuf),
      'sample-alpha.png': sha256(alphaPngBuf),
    },
    limitations: [
      'Results measure browser-native HTML5 Canvas 2D encoding (toBlob) in Headless Chromium on a single desktop machine; hardware, browser engine (Blink vs Gecko vs WebKit), and dedicated WASM/CLI encoders (such as cjpeg, libwebp, libavif/svt-av1) produce different byte sizes and encode timings.',
      result.avifNativeCanvasEncodeSupported
        ? 'Native browser canvas.toBlob("image/avif") was supported and measured directly.'
        : `Native browser canvas.toBlob("image/avif") is not supported in this Chromium build (falls back to ${result.avifProbeActualMime}). Rather than fabricating AVIF metrics or cherry-picking third-party numbers, AVIF browser-native rows are explicitly recorded as encoderSupported: false so readers can see the exact real-world browser encoding gap.`,
      'JPEG does not support an alpha transparency channel; transparent pixels are flattened onto an opaque background during JPEG encoding.',
      'Results across 6 fixtures illustrate format trade-offs across image categories and should not be treated as universal rules for every photograph or graphic.',
    ],
    fixtures: result.fixtures,
    runs: result.runs,
  };

  const jsonPath = path.join(DATA_DIR, 'kblimit-webp-avif-jpg-study-2026-11-25.json');
  fs.writeFileSync(jsonPath, JSON.stringify(dataset, null, 2), 'utf-8');

  // Build CSV
  const csvHeaders = [
    'fixture_id',
    'category',
    'source_format',
    'orig_width',
    'orig_height',
    'original_bytes',
    'has_transparency',
    'output_format',
    'quality',
    'encoder_supported',
    'output_width',
    'output_height',
    'output_bytes',
    'compression_percent',
    'encode_time_ms',
    'decode_time_ms',
    'transparency_preserved',
    'methodology_version',
    'generated_date',
  ];
  const csvLines = [csvHeaders.join(',')];
  for (const r of result.runs) {
    csvLines.push(
      [
        r.fixtureId,
        `"${r.category}"`,
        r.sourceFormat,
        r.origWidth,
        r.origHeight,
        r.originalBytes,
        r.hasTransparency,
        r.outputFormat,
        r.quality,
        r.encoderSupported,
        r.outputWidth ?? '',
        r.outputHeight ?? '',
        r.outputBytes ?? '',
        r.compressionPercent ?? '',
        r.encodeTimeMs ?? '',
        r.decodeTimeMs ?? '',
        r.transparencyPreserved ?? '',
        dataset.methodologyVersion,
        generatedDate,
      ].join(',')
    );
  }
  const csvPath = path.join(DATA_DIR, 'kblimit-webp-avif-jpg-study-2026-11-25.csv');
  fs.writeFileSync(csvPath, csvLines.join('\n') + '\n', 'utf-8');

  console.log('Study #2 generated successfully!');
  console.log('Browser:', dataset.environment.browser);
  console.log('AVIF native canvas encode supported:', result.avifNativeCanvasEncodeSupported);
  console.log('Total runs:', result.runs.length);
  console.log('JSON:', jsonPath);
  console.log('CSV:', csvPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
