/**
 * assets/js/performance.js
 * Responsibility: privacy-respecting performance enhancements — capability class,
 * tab-visibility flag and off-screen animation pausing. No tracking, no network.
 * Exported API: initPerformance()
 * DOM contract: sets data-voc-performance, data-voc-tab-hidden, data-voc-paused,
 * data-voc-perf-init and the optional voc-loaded class on <html>.
 */

function hasSaveData() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return Boolean(connection && connection.saveData === true);
}

function prefersReducedData() {
  try {
    return typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-data: reduce)").matches;
  } catch {
    return false;
  }
}

function hasLowMemory() {
  const memory = Number(navigator.deviceMemory);
  return Number.isFinite(memory) && memory > 0 && memory <= 2;
}

function hasLowCpu() {
  const cores = Number(navigator.hardwareConcurrency);
  return Number.isFinite(cores) && cores > 0 && cores <= 2;
}

function isLiteMode() {
  return hasSaveData() || prefersReducedData() || hasLowMemory() || hasLowCpu();
}

function applyTabVisibility() {
  document.documentElement.dataset.vocTabHidden =
    document.visibilityState === "hidden" ? "true" : "false";
}

function setupOffscreenPause() {
  const targets = document.querySelectorAll("[data-voc-pause-offscreen]");
  if (!targets.length) return;

  targets.forEach((element) => {
    element.dataset.vocPaused = "false";
  });

  if (typeof IntersectionObserver !== "function") return;

  let observer;
  try {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.dataset.vocPaused = entry.isIntersecting ? "false" : "true";
      });
    }, { rootMargin: "100px 0px" });
  } catch {
    return;
  }

  targets.forEach((element) => observer.observe(element));
}

function markLoaded() {
  document.documentElement.classList.add("voc-loaded");
}

export function initPerformance() {
  const root = document.documentElement;
  if (root.dataset.vocPerfInit === "true") return;
  root.dataset.vocPerfInit = "true";

  root.dataset.vocPerformance = isLiteMode() ? "lite" : "full";
  applyTabVisibility();
  setupOffscreenPause();

  document.addEventListener("visibilitychange", applyTabVisibility);

  if (document.readyState === "complete") {
    markLoaded();
  } else {
    window.addEventListener("load", markLoaded, { once: true });
  }
}