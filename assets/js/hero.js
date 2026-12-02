/**
 * hero.js
 *
 * Responsibility:
 *   Lightweight decorative pointer parallax for the hero signal visual.
 *   Maps pointer position over the hero zone to normalised (−1…1) CSS
 *   variables consumed by hero.css for a subtle translate effect.
 *
 * Exported API:
 *   initHero()
 *
 * DOM contract (MASTER_SPECIFICATION.md §8.3, §9):
 *   [data-voc-hero-visual]  visual root: --voc-pointer-x / --voc-pointer-y
 *                           (unitless, −1…1), data-voc-pointer-active="true|false"
 *   .voc-hero               pointer zone (closest ancestor of the visual)
 */

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export function initHero() {
  const root = document.querySelector("[data-voc-hero-visual]");
  if (!root) return;
  if (root.dataset.vocHeroReady === "true") return;

  const zone = root.closest(".voc-hero") || root;
  const finePointer = window.matchMedia(FINE_POINTER);
  const reducedMotion = window.matchMedia(REDUCED_MOTION);

  let enabled = false;
  let frameId = 0;
  let pending = null;
  let rect = null;

  function refreshRect() {
    rect = root.getBoundingClientRect();
  }

  function writeVars() {
    frameId = 0;
    if (!pending) return;
    const { x, y } = pending;
    pending = null;
    root.style.setProperty("--voc-pointer-x", x.toFixed(3));
    root.style.setProperty("--voc-pointer-y", y.toFixed(3));
    root.dataset.vocPointerActive = "true";
  }

  function schedule() {
    if (frameId) return;
    frameId = window.requestAnimationFrame(writeVars);
  }

  function reset() {
    if (frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
    pending = null;
    root.style.setProperty("--voc-pointer-x", "0");
    root.style.setProperty("--voc-pointer-y", "0");
    root.dataset.vocPointerActive = "false";
  }

  function onPointerMove(event) {
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    pending = {
      x: clamp((event.clientX - cx) / (rect.width / 2)),
      y: clamp((event.clientY - cy) / (rect.height / 2)),
    };
    schedule();
  }

  let resizePending = false;
  function onResize() {
    if (resizePending) return;
    resizePending = true;
    window.requestAnimationFrame(() => {
      resizePending = false;
      refreshRect();
    });
  }

  function attach() {
    refreshRect();
    zone.addEventListener("pointermove", onPointerMove, { passive: true });
    zone.addEventListener("pointerleave", reset, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
  }

  function detach() {
    zone.removeEventListener("pointermove", onPointerMove);
    zone.removeEventListener("pointerleave", reset);
    window.removeEventListener("resize", onResize);
    rect = null;
    reset();
  }

  function sync() {
    const shouldEnable = finePointer.matches && !reducedMotion.matches;
    if (shouldEnable === enabled) return;
    enabled = shouldEnable;
    if (shouldEnable) attach();
    else detach();
  }

  function onMediaChange() {
    sync();
  }

  function subscribe(mq) {
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onMediaChange);
    } else if (typeof mq.addListener === "function") {
      mq.addListener(onMediaChange);
    }
  }

  root.style.setProperty("--voc-pointer-x", "0");
  root.style.setProperty("--voc-pointer-y", "0");
  root.dataset.vocPointerActive = "false";
  subscribe(finePointer);
  subscribe(reducedMotion);
  sync();

  root.dataset.vocHeroReady = "true";
}

function clamp(value) {
  if (value > 1) return 1;
  if (value < -1) return -1;
  return value;
}