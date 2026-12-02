/**
 * navigation.js
 *
 * Responsibility:
 *   Accessible responsive navigation for the VOCALIS single-page site.
 *   - Mobile menu open/close with focus management and a focus trap.
 *   - Escape / outside-pointerdown / link-click / desktop-change close.
 *   - Body scroll lock while the mobile panel is open (via `voc-menu-open`).
 *   - Header scrolled state (data-scrolled="true" past 8px).
 *   - Scrollspy for [data-voc-nav-link] using IntersectionObserver.
 *   - Consistency cleanup on bfcache restore.
 *
 * Exported API:
 *   initNavigation()
 *
 * DOM contract (MASTER_SPECIFICATION.md §8.2, §9):
 *   [data-voc-header]    header root (also gains data-voc-nav-ready / data-scrolled)
 *   #voc-menu-toggle     mobile menu toggle button (aria-expanded / aria-label)
 *   #voc-primary-nav     nav root with data-open="true|false"
 *   [data-voc-nav-link]  nav links (scrollspy target: is-active + aria-current)
 *   .voc-header__cta     header CTA (closes mobile menu on click)
 *   <html>               gains/loses `voc-menu-open` while the mobile menu is open
 */

const DESKTOP_QUERY = "(min-width: 1024px)";
const SCROLL_THRESHOLD = 8;

export function initNavigation() {
  const header = document.querySelector("[data-voc-header]");
  if (!header) return;

  /* Idempotency: the initializer arms `data-voc-nav-ready` last, so this
     exact attribute is a reliable "already initialised" flag. */
  if (header.dataset.vocNavReady === "true") return;

  const nav = document.getElementById("voc-primary-nav");
  if (!nav) return;

  const toggle = document.getElementById("voc-menu-toggle");
  const html = document.documentElement;
  const desktop = window.matchMedia(DESKTOP_QUERY);

  let isOpen = false;

  /* Closed by default; CSS only collapses the panel after
     data-voc-nav-ready is set (below). */
  nav.dataset.open = "false";

  /* ---------------------------------------------------------------- */
  /* Header scrolled state — passive scroll + rAF throttle            */
  /* ---------------------------------------------------------------- */
  let scrollFramePending = false;

  const updateScrolled = () => {
    scrollFramePending = false;
    header.dataset.scrolled =
      window.scrollY > SCROLL_THRESHOLD ? "true" : "false";
  };

  const onScroll = () => {
    if (scrollFramePending) return;
    scrollFramePending = true;
    window.requestAnimationFrame(updateScrolled);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  updateScrolled();

  /* ---------------------------------------------------------------- */
  /* Scrollspy                                                        */
  /* ---------------------------------------------------------------- */
  setupScrollspy(nav);

  /* If the toggle is absent there is no mobile menu to control.
     Per the contract, do not arm `data-voc-nav-ready` in that case
     (CSS uses the flag to collapse the panel — without a toggle it
     would become unusable). Scrolled state and scrollspy above
     remain active. */
  if (!toggle) return;

  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");

  /* ---------------------------------------------------------------- */
  /* Focusable list for the trap (toggle + nav focusables)            */
  /* ---------------------------------------------------------------- */
  function getNavFocusable() {
    const nodes = [];
    if (isVisible(toggle)) nodes.push(toggle);
    nav.querySelectorAll("a[href], button:not([disabled])").forEach((el) => {
      if (isVisible(el)) nodes.push(el);
    });
    return nodes;
  }

  /* ---------------------------------------------------------------- */
  /* Open / close                                                     */
  /* ---------------------------------------------------------------- */
  function openMenu() {
    if (isOpen) return;
    if (desktop.matches) return;

    isOpen = true;
    nav.dataset.open = "true";
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    html.classList.add("voc-menu-open");

    /* Move focus into the panel on the next frame, after CSS has
       switched the panel state. */
    window.requestAnimationFrame(() => {
      const first = nav.querySelector("a[href], button:not([disabled])");
      if (first) first.focus();
    });
  }

  function closeMenu({ restoreFocus = false } = {}) {
    const wasOpen = isOpen;
    const focusWasInside = header.contains(document.activeElement);

    isOpen = false;
    nav.dataset.open = "false";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    html.classList.remove("voc-menu-open");

    if (wasOpen && restoreFocus && focusWasInside) {
      toggle.focus();
    }
  }

  /* ---------------------------------------------------------------- */
  /* bfcache consistency: never leave a "phantom open" panel behind    */
  /* ---------------------------------------------------------------- */
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    if (isOpen) closeMenu({ restoreFocus: false });
  });

  /* ---------------------------------------------------------------- */
  /* Toggle click                                                      */
  /* ---------------------------------------------------------------- */
  toggle.addEventListener("click", () => {
    if (isOpen) closeMenu({ restoreFocus: false });
    else openMenu();
  });

  /* ---------------------------------------------------------------- */
  /* Escape closes with focus restore                                  */
  /* ---------------------------------------------------------------- */
  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key !== "Escape") return;
    closeMenu({ restoreFocus: true });
  });

  /* ---------------------------------------------------------------- */
  /* Outside pointerdown closes without focus restore                  */
  /* ---------------------------------------------------------------- */
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!isOpen) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (header.contains(target)) return;
      closeMenu({ restoreFocus: false });
    },
    { passive: true }
  );

  /* ---------------------------------------------------------------- */
  /* Nav link / header CTA click closes without stealing focus         */
  /* and without preventing default (native anchor / scroll happens).  */
  /* ---------------------------------------------------------------- */
  nav.addEventListener("click", (event) => {
    if (!isOpen) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (
      target.closest("[data-voc-nav-link]") ||
      target.closest(".voc-header__cta")
    ) {
      closeMenu({ restoreFocus: false });
    }
  });

  /* ---------------------------------------------------------------- */
  /* Desktop breakpoint change closes the panel (no focus restore)     */
  /* ---------------------------------------------------------------- */
  const onDesktopChange = (event) => {
    if (event.matches && isOpen) closeMenu({ restoreFocus: false });
  };

  if (typeof desktop.addEventListener === "function") {
    desktop.addEventListener("change", onDesktopChange);
  } else if (typeof desktop.addListener === "function") {
    desktop.addListener(onDesktopChange);
  }

  /* ---------------------------------------------------------------- */
  /* Focus trap while the mobile panel is open                         */
  /* ---------------------------------------------------------------- */
  header.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key !== "Tab") return;

    const focusables = getNavFocusable();
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    const insideTrap = focusables.indexOf(active) !== -1;

    if (!insideTrap) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }

    if (event.shiftKey) {
      if (active === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ---------------------------------------------------------------- */
  /* Arm the CSS contract LAST (after all listeners are attached)      */
  /* ---------------------------------------------------------------- */
  header.dataset.vocNavReady = "true";
}

/* ==================================================================== */
/* Module-local helpers (intentionally duplicated per the spec — there  */
/* is no shared utils file, so small helpers live in each module).      */
/* ==================================================================== */

function isVisible(el) {
  if (!el || !el.isConnected) return false;
  return (
    el.offsetWidth > 0 ||
    el.offsetHeight > 0 ||
    el.getClientRects().length > 0
  );
}

function setupScrollspy(nav) {
  const linkNodes = nav.querySelectorAll("[data-voc-nav-link]");
  if (linkNodes.length === 0) return;

  const linkMap = new Map();
  linkNodes.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.length < 2 || href.charAt(0) !== "#") return;
    const id = href.slice(1);
    const section = document.getElementById(id);
    if (!section) return;
    linkMap.set(section, link);
  });

  if (linkMap.size === 0) return;

  const allLinks = Array.from(linkMap.values());
  const homeLink =
    allLinks.find((link) => link.getAttribute("href") === "#home") || null;

  const activate = (link) => {
    allLinks.forEach((candidate) => {
      if (candidate === link) {
        candidate.classList.add("is-active");
        candidate.setAttribute("aria-current", "location");
      } else {
        candidate.classList.remove("is-active");
        candidate.removeAttribute("aria-current");
      }
    });
  };

  const activateHomeAtTop = () => {
    if (window.scrollY < SCROLL_THRESHOLD && homeLink) {
      activate(homeLink);
    }
  };

  if (typeof IntersectionObserver === "function") {
    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < SCROLL_THRESHOLD) {
          activateHomeAtTop();
          return;
        }
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const link = linkMap.get(entry.target);
          if (link) activate(link);
        });
      },
      {
        rootMargin: "-45% 0px -50% 0px",
        threshold: 0,
      }
    );

    linkMap.forEach((_link, section) => observer.observe(section));
  }

  /* Top-of-page safety net: keeps "Home" active at scrollY < 8 even
     when no section crosses the 45%–50% band (and when IO is absent). */
  window.addEventListener("scroll", activateHomeAtTop, { passive: true });
  activateHomeAtTop();
}