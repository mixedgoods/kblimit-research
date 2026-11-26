# Research Index

Complete index of studies, datasets, fixtures, charts, and methodology scripts in this repository.

## Study 1 — PNG Straight-RGBA Transparency

- **Overview:** [`research/png-straight-rgba/README.md`](./research/png-straight-rgba/README.md)
- **Methodology:** [`research/png-straight-rgba/methodology/METHODOLOGY.md`](./research/png-straight-rgba/methodology/METHODOLOGY.md)
- **Reproduction Script:** [`research/png-straight-rgba/methodology/reproduce-pixel-diff.mjs`](./research/png-straight-rgba/methodology/reproduce-pixel-diff.mjs)
- **128×128 RGBA Fixture:** [`research/png-straight-rgba/fixtures/kblimit-rgba-fidelity-fixture.png`](./research/png-straight-rgba/fixtures/kblimit-rgba-fidelity-fixture.png) (`65,737 B`, SHA-256 `c141c443751c6781f4cd5fa4a9b177620905c0ad337eaee00c082cd2b05839ef`)
- **Fixture Checksums:** [`research/png-straight-rgba/fixtures/SHA256SUMS.txt`](./research/png-straight-rgba/fixtures/SHA256SUMS.txt)
- **JSON Dataset (Study 1 + 12 Exact-KB Runs):** [`research/png-straight-rgba/results/kblimit-benchmarks-2026-11-24.json`](./research/png-straight-rgba/results/kblimit-benchmarks-2026-11-24.json)
- **CSV Dataset (12 Exact-KB Runs):** [`research/png-straight-rgba/results/kblimit-exact-kb-benchmarks-2026-11-24.csv`](./research/png-straight-rgba/results/kblimit-exact-kb-benchmarks-2026-11-24.csv)
- **Architecture Diagram (SVG):** [`research/png-straight-rgba/results/png-straight-rgba-vs-canvas-alpha.svg`](./research/png-straight-rgba/results/png-straight-rgba-vs-canvas-alpha.svg)
- **Canonical KBLimit Pages:** https://kblimit.com/guides/png-transparency-and-canvas-alpha/ · https://kblimit.com/benchmarks/

## Study 2 — WebP vs. AVIF vs. JPG

- **Overview:** [`research/webp-avif-jpg/README.md`](./research/webp-avif-jpg/README.md)
- **Methodology:** [`research/webp-avif-jpg/methodology/METHODOLOGY.md`](./research/webp-avif-jpg/methodology/METHODOLOGY.md)
- **Reproduction Script:** [`research/webp-avif-jpg/methodology/reproduce-study2.mjs`](./research/webp-avif-jpg/methodology/reproduce-study2.mjs)
- **JSON Dataset (72 Runs + Fixture Hashes):** [`research/webp-avif-jpg/datasets/kblimit-webp-avif-jpg-study-2026-11-25.json`](./research/webp-avif-jpg/datasets/kblimit-webp-avif-jpg-study-2026-11-25.json)
- **CSV Dataset (73 Lines incl. Header):** [`research/webp-avif-jpg/datasets/kblimit-webp-avif-jpg-study-2026-11-25.csv`](./research/webp-avif-jpg/datasets/kblimit-webp-avif-jpg-study-2026-11-25.csv)
- **Quality 80% Chart (SVG):** [`research/webp-avif-jpg/charts/study2-webp-vs-jpg-q80-chart.svg`](./research/webp-avif-jpg/charts/study2-webp-vs-jpg-q80-chart.svg)
- **Source Fixtures:**
  - [`research/webp-avif-jpg/datasets/fixtures/sample-photo.jpg`](./research/webp-avif-jpg/datasets/fixtures/sample-photo.jpg)
  - [`research/webp-avif-jpg/datasets/fixtures/large-photo.jpg`](./research/webp-avif-jpg/datasets/fixtures/large-photo.jpg)
  - [`research/webp-avif-jpg/datasets/fixtures/sample-alpha.png`](./research/webp-avif-jpg/datasets/fixtures/sample-alpha.png)
  - [`research/webp-avif-jpg/datasets/fixtures/SHA256SUMS.txt`](./research/webp-avif-jpg/datasets/fixtures/SHA256SUMS.txt)
- **Canonical KBLimit Page:** https://kblimit.com/studies/webp-vs-avif-vs-jpg/
