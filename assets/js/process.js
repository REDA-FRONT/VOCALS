/**
 * assets/js/process.js
 * Decorative phase cycling for the illustrative voice console and active-step highlighting.
 * Exports: initProcess()
 * Relies on: [data-voc-console], .voc-chip[data-voc-phase], [data-voc-console-state],
 * [data-voc-step]; process.css and animations.css phase styling.
 */

const CONSOLE_INTERVAL_MS = 2600;

function reducedMotionQuery() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  return window.matchMedia("(prefers-reduced-motion: reduce)");
}

function prefersReducedMotion(query) {
  return Boolean(query && query.matches);
}

function onReducedMotionChange(query, handler) {
  if (!query) return;
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", handler);
  } else if (typeof query.addListener === "function") {
    query.addListener(handler);
  }
}

let initialized = false;

export function initProcess() {
  if (initialized) return;
  initialized = true;

  const query = reducedMotionQuery();
  initConsole(document.querySelector("[data-voc-console]"), query);
  initSteps(Array.from(document.querySelectorAll("[data-voc-step]")), query);
}

function initConsole(root, query) {
  if (!root || root.dataset.vocReady === "true") return;

  const chips = Array.from(root.querySelectorAll(".voc-chip[data-voc-phase]"));
  const label = root.querySelector("[data-voc-console-state]");
  if (chips.length < 2 || !label) return;

  let index = 0;
  let timer = null;
  let intersecting = false;
  let reduced = prefersReducedMotion(query);

  const setPhase = (nextIndex) => {
    const chip = chips[nextIndex];
    if (!chip) return;
    chips.forEach((item) => item.classList.remove("is-active"));
    chip.classList.add("is-active");
    root.dataset.vocPhase = chip.dataset.vocPhase || "";
    label.textContent = chip.textContent.trim();
  };

  const stop = () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  const syncTimer = () => {
    const shouldRun = !reduced && intersecting && document.visibilityState === "visible";
    if (!shouldRun) {
      stop();
      return;
    }
    if (timer === null) {
      timer = setInterval(() => {
        index = (index + 1) % chips.length;
        setPhase(index);
      }, CONSOLE_INTERVAL_MS);
    }
  };

  const handleReducedChange = () => {
    reduced = prefersReducedMotion(query);
    if (reduced) {
      stop();
      index = 0;
      setPhase(0);
    }
    syncTimer();
  };

  setPhase(0);

  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver((entries) => {
      intersecting = Boolean(entries[0] && entries[0].isIntersecting);
      syncTimer();
    }, { threshold: 0.25 }).observe(root);
  }

  document.addEventListener("visibilitychange", syncTimer);
  onReducedMotionChange(query, handleReducedChange);
  syncTimer();

  root.dataset.vocReady = "true";
}

function initSteps(steps, query) {
  if (!steps.length) return;

  let observer = null;
  const visible = new Set();

  const setActive = (nextIndex) => {
    if (nextIndex < 0 || nextIndex >= steps.length) return;
    steps.forEach((step, i) => step.classList.toggle("is-active", i === nextIndex));
  };

  setActive(0);

  const stopObserver = () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    visible.clear();
  };

  const startObserver = () => {
    if (observer || typeof IntersectionObserver !== "function" || prefersReducedMotion(query)) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const i = steps.indexOf(entry.target);
        if (i < 0) return;
        if (entry.isIntersecting) visible.add(i);
        else visible.delete(i);
      });
      if (visible.size > 0) setActive(Math.min(...visible));
    }, { rootMargin: "-35% 0px -45% 0px", threshold: 0 });
    steps.forEach((step) => observer.observe(step));
  };

  const handleReducedChange = () => {
    if (prefersReducedMotion(query)) {
      stopObserver();
      setActive(0);
    } else {
      startObserver();
    }
  };

  if (typeof IntersectionObserver === "function" && !prefersReducedMotion(query)) {
    startObserver();
  } else {
    setActive(0);
  }

  onReducedMotionChange(query, handleReducedChange);
}