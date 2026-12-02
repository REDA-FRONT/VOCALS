# `assets/images/` — Image Assets

This folder exists so the asset tree is complete and predictable, but it intentionally contains **no image files**. Only this README lives here.

## Why there are no images

VOCALIS is built entirely with CSS and inline SVG. Every visual — the hero signal orb, the waveform bars, the icons, the gradients, the floating glass panels, the footer watermark — is drawn with CSS shapes, gradients, borders, and inline SVG markup inside `index.html` and the stylesheets.

There are no photographs, no portraits, no stock imagery, no illustrations from external services, and no third-party image hosts. This is deliberate:

- **Honesty:** VOCALIS is a fictional portfolio concept and visual demonstration. It does not depict real customers, real staff, or a live service.
- **Performance:** zero image requests means nothing to download, decode, or lay out — the page stays fast on slow connections.
- **Consistency:** vector-drawn visuals scale cleanly from 320px to 1920px and share one design language.

## Rules for adding images later

If an image is ever added, it must follow these rules:

1. **Keep it local.** Store the file in this folder and reference it with a relative path (`assets/images/example.svg`). Never use a root-absolute path such as `/assets/images/…` — the site must keep working on static hosting under a subpath (e.g. GitHub Pages).
2. **No third-party hosting.** No CDN links, no hotlinked images, no remote image services.
3. **Prefer SVG** for graphics, icons, diagrams, and anything vector-shaped. Use **WebP or AVIF** for raster imagery, with a fallback only if genuinely needed.
4. **Compress aggressively.** Optimise SVGs (strip metadata, editor cruft, unused groups) and compress raster files before committing.
5. **Always declare dimensions.** Set `width` and `height` attributes on every `<img>` so layout does not shift while the page loads.
6. **Defer below-the-fold images.** Add `loading="lazy"` to any image not visible in the first viewport.
7. **Write real `alt` text.** Describe the image's purpose in context. Use `alt=""` only for purely decorative images, and never omit the attribute.
8. **No images of real people** unless the owner holds the rights and documented consent. No identifiable faces, no stock portraits.
9. **No fake evidence.** Do not add screenshots, logos, or imagery implying VOCALIS is a live, working product.

## Naming and size

- **Naming:** lowercase-kebab-case, descriptive, no spaces or capitals — e.g. `hero-signal-orb.svg`, `use-case-healthcare.webp`.
- **Size:** aim for **≤ 150 KB per raster image**. If a raster file exceeds that, resize or re-compress it before committing.

## Keep the architecture intact

Adding an image requires matching changes in `index.html` and, where relevant, the owning CSS file. It also adds a file to a project deliberately fixed at exactly **25 files**. Do not add images casually; if the 25-file architecture is to change, that must be a deliberate owner decision documented in `PROJECT_STRUCTURE_NOTE.txt`.

## Checklist before committing an image

- [ ] File lives in `assets/images/` and is referenced with a relative path.
- [ ] Format is SVG for graphics, WebP/AVIF for raster.
- [ ] Compressed and under ~150 KB (raster).
- [ ] `width` and `height` set on the `<img>` element.
- [ ] `loading="lazy"` if below the fold.
- [ ] Meaningful `alt` text, or `alt=""` if decorative.
- [ ] No real people, no third-party hosts, no misleading claims.
- [ ] HTML and CSS updated to match, and the 25-file rule respected or deliberately revised.