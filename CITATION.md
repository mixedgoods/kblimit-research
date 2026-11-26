# Citation & Attribution Instructions

If you reference these datasets, fixtures, charts, or methodology in a technical article, engineering blog post, or paper, please attribute **KBLimit** and link to the corresponding canonical study page.

---

## Canonical Research URLs

- **Study 1 (PNG Straight-RGBA Transparency):**
  - Technical Guide: https://kblimit.com/guides/png-transparency-and-canvas-alpha/
  - Interactive Benchmark Lab: https://kblimit.com/benchmarks/
- **Study 2 (WebP vs. AVIF vs. JPG):**
  - Full Study & Interactive Tables: https://kblimit.com/studies/webp-vs-avif-vs-jpg/

---

## Ready-to-Use Citation Snippets

### Markdown (Technical Articles & Engineering Blogs)

**Study 1:**
> Data and 128×128 RGBA verification fixture from KBLimit, ["PNG Transparency and HTML5 Canvas Premultiplied Alpha"](https://kblimit.com/guides/png-transparency-and-canvas-alpha/) (measured 2026-11-24 in Headless Chromium `158.0.8127.37`; [Benchmark Lab](https://kblimit.com/benchmarks/)).

**Study 2:**
> Data from KBLimit, ["WebP vs. AVIF vs. JPG: Browser-Native Encoding Benchmark"](https://kblimit.com/studies/webp-vs-avif-vs-jpg/) (72 automated `canvas.toBlob()` runs measured 2026-11-25 in Headless Chromium `158.0.8127.37`).

### BibTeX

```bibtex
@misc{kblimit2026pngrgba,
  author       = {{KBLimit}},
  title        = {PNG Straight-RGBA Transparency vs. HTML5 Canvas 2D Premultiplied Alpha},
  year         = {2026},
  month        = nov,
  howpublished = {\url{https://kblimit.com/guides/png-transparency-and-canvas-alpha/}},
  note         = {Measured 2026-11-24 in Headless Chromium 158.0.8127.37; dataset at https://kblimit.com/benchmarks/}
}

@misc{kblimit2026webpavifjpg,
  author       = {{KBLimit}},
  title        = {WebP vs. AVIF vs. JPG: Browser-Local Encoding Size, Speed \& Transparency Study},
  year         = {2026},
  month        = nov,
  howpublished = {\url{https://kblimit.com/studies/webp-vs-avif-vs-jpg/}},
  note         = {Measured 2026-11-25 in Headless Chromium 158.0.8127.37 (72 runs)}
}
```
