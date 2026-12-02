# VOCALIS — Intelligent AI Voice Experiences

VOCALIS is a fictional SaaS portfolio concept: a premium, dark, art-directed, single-page static website that explores how intelligent AI voice experiences could look and feel for modern business communication. It is designed and built as a frontend showcase for businesses in the UAE and internationally.

> **Disclaimer — portfolio concept only.** VOCALIS is a fictional portfolio concept and visual demonstration, not an active commercial voice-AI service. The “voice console” is a visual illustration only: no audio is captured or processed, no calls are placed, and no APIs are connected. No microphone or audio APIs are used anywhere in this project.

## Highlights

- Premium dark art direction with an editorial, layered, premium-technology feel.
- Single-page static website with seven content sections and a floating contact dock.
- Responsive composition designed deliberately for 320px through 1920px.
- Accessible foundations: keyboard operation, ARIA where needed, reduced-motion support, and forced-colours handling.
- Performance-conscious: no dependencies, no build step, no remote fonts or images, and no network requests except when a visitor opens the Instagram link.
- Inline SVG visuals only; the signal orb, waveform language, icons, and brand marks are all local markup.

## Tech stack

- HTML5
- CSS3 with custom properties and 11 ordered stylesheets
- Vanilla JavaScript ES modules
- Inline SVG for all visuals and icons
- No frameworks, libraries, npm, build tools, CDNs, remote fonts, remote images, analytics, or tracking

## Project structure

The repository contains exactly 25 files:

```text
VOCALIS/
├── index.html
├── README.md
├── PROJECT_STRUCTURE_NOTE.txt
└── assets/
    ├── css/
    │   ├── tokens.css
    │   ├── base.css
    │   ├── layout.css
    │   ├── header.css
    │   ├── hero.css
    │   ├── features.css
    │   ├── process.css
    │   ├── contact.css
    │   ├── animations.css
    │   ├── responsive.css
    │   └── accessibility.css
    ├── js/
    │   ├── config.js
    │   ├── main.js
    │   ├── navigation.js
    │   ├── hero.js
    │   ├── motion.js
    │   ├── features.js
    │   ├── process.js
    │   ├── faq.js
    │   ├── contact.js
    │   └── performance.js
    └── images/
        └── README.md
```

- `index.html` — the single document containing all semantic markup, copy, and inline SVG.
- `PROJECT_STRUCTURE_NOTE.txt` — a plain-text developer map of responsibilities, dependencies, and change rules.
- `assets/css/` — design tokens, base styles, layout, section styles, animation bindings, responsive queries, and accessibility overrides.
- `assets/js/` — the single module entry point and eight self-contained initializers.
- `assets/images/` — intentionally image-free; its README explains the rules for adding images later.

## Run locally

Because the project uses JavaScript ES modules, most browsers will not load the scripts correctly from a `file://` URL. Serve the folder through a local static server instead.

Option 1: use the VS Code “Live Server” extension and open the served page.

Option 2: from the project root, run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## Configure contact details

Open `assets/js/config.js` and replace the placeholder:

```js
BUSINESS_EMAIL = "REPLACE_WITH_REAL_BUSINESS_EMAIL"
```

with a real business email address when you are ready to publish it. Until it is replaced, the email actions are hidden or disabled gracefully, and the site directs visitors to Instagram instead.

Instagram contact is already configured as `@reda_mhmd.co` at `https://www.instagram.com/reda_mhmd.co/`.

Never commit an email address you do not want to make public.

## Deploy to GitHub Pages

1. Push the repository to GitHub.
2. Open the repository’s **Settings**.
3. Go to **Pages**.
4. Under **Deploy from a branch**, choose the `main` branch and the repository root.
5. Save the settings and wait for GitHub Pages to publish.

All asset paths are relative, so the site works under a project path such as `https://<user>.github.io/<repo>/` as well as at a domain root.

## Architecture notes

### CSS load order and responsibilities

The stylesheets are loaded in this exact order:

| Order | File | Responsibility |
|---:|---|---|
| 1 | `assets/css/tokens.css` | Single source of design tokens: colours, type, spacing, radii, shadows, motion, layers, and layout constraints. |
| 2 | `assets/css/base.css` | Reset, document defaults, typography baseline, links, button system, focus styling, form baselines, and shared primitives. |
| 3 | `assets/css/layout.css` | Containers, main wrapper, section rhythm and separators, section headers, eyebrow labels, and generic grids. |
| 4 | `assets/css/header.css` | Header, wordmark, desktop navigation, header CTA, and mobile menu toggle visuals. |
| 5 | `assets/css/hero.css` | Hero layout, typography, background lines, aurora, signal orb, rings, bars, floating panels, and tag. |
| 6 | `assets/css/features.css` | Platform introduction, concept note, capability list, and the six-card Features zig-zag grid. |
| 7 | `assets/css/process.css` | How It Works steps, illustrative voice console, static waveform, status, skeleton lines, phase chips, and Use Cases cards. |
| 8 | `assets/css/contact.css` | FAQ accordion, Contact panel, contact cards, floating dock, footer, and oversized watermark. |
| 9 | `assets/css/animations.css` | All keyframes, animation bindings, progressive reveal system, pause rules, and lite performance mode. |
| 10 | `assets/css/responsive.css` | Every width-based media query, including the mobile navigation panel and large-screen refinements. |
| 11 | `assets/css/accessibility.css` | Skip link, reduced motion, forced colours, increased contrast, and touch/hover-none adjustments. |

### JavaScript entry point and initializers

`assets/js/main.js` is the only script entry point. It imports and runs eight initializers in a fail-safe way:

1. `initNavigation()` — accessible responsive navigation, scroll lock, header scrolled state, and scrollspy.
2. `initHero()` — lightweight decorative pointer parallax for the hero visual.
3. `initMotion()` — IntersectionObserver-based progressive reveal that never leaves content hidden if something fails.
4. `initFeatures()` — optional pointer spotlight enhancement for feature cards.
5. `initProcess()` — decorative phase cycling for the illustrative voice console and active-step highlighting.
6. `initFAQ()` — accessible FAQ accordion with ARIA state and keyboard navigation.
7. `initContact()` — applies Instagram and email configuration and sets the dynamic copyright year.
8. `initPerformance()` — capability class, tab-visibility flag, and off-screen animation pausing.

### Naming convention

- CSS custom properties use the `--voc-` prefix.
- Classes and ids use the `voc-` prefix, with BEM-style structure where useful.
- JavaScript hooks use `data-voc-*` attributes.
- State classes include `is-active`, `is-open`, `is-visible`, and `is-spotlit`.

### Progressive enhancement

All content is visible and usable without JavaScript: the navigation remains available, FAQ answers are expanded, reveal elements are visible, Instagram links work, and the unconfigured email state is explained. CSS only hides or collapses content after the relevant module sets its ready flag, such as `data-voc-nav-ready`, `html.voc-motion-ready`, or `.voc-faq[data-voc-ready="true"]`.

## Accessibility and performance notes

Accessibility:

- Semantic landmarks, one `h1`, ordered heading levels, and section labelling.
- Skip link as the first focusable element.
- Visible focus states and keyboard-operable menu and FAQ.
- Decorative SVGs and the illustrative console frame are hidden from assistive technology; the console caption remains available.
- State is never conveyed by colour alone.
- Reduced-motion, forced-colours, and increased-contrast preferences are respected.
- External links use `target="_blank"`, `rel="noopener noreferrer"`, and visually hidden new-tab text.

Performance:

- No dependencies, no build step, no canvas/WebGL, and no remote requests.
- Motion is limited to `transform` and `opacity`.
- Off-screen and hidden-tab animations pause; lite mode disables non-essential motion.
- Scroll and pointer work is passive and throttled with `requestAnimationFrame`.
- Inline SVG icons are kept small and simple.

## Customisation tips

- Change colours and design tokens in `assets/css/tokens.css`.
- Change visible copy and inline SVG content in `index.html`.
- Change contact configuration in `assets/js/config.js`.
- Keep the 11 stylesheet order intact; later files depend on the cascade order.
- Do not add remote fonts, images, scripts, or tracking without reconsidering the project’s static, dependency-free constraints.

## Browser support

Current evergreen browsers: Chrome, Edge, Firefox, and Safari.

## Credits and rights

VOCALIS is a portfolio piece and visual demonstration. No open-source licence is granted; all rights are reserved by the project owner. This documentation intentionally avoids invented author names, repository URLs, email addresses, metrics, testimonials, and licence names.