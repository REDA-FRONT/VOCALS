/**
 * assets/js/features.js
 * Responsibility: Optional pointer spotlight enhancement for the feature cards.
 * Exported API: initFeatures()
 * DOM contract: .voc-features__grid, [data-voc-feature], .is-spotlit, --voc-spot-x/y
 */

export function initFeatures() {
  const grid = document.querySelector(".voc-features__grid");

  if (!grid || grid.dataset.vocReady === "true") {
    return;
  }

  if (typeof window.matchMedia !== "function") {
    grid.dataset.vocReady = "true";
    return;
  }

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let enabled = false;
  let rafId = 0;
  let pendingCard = null;
  let pendingX = 0;
  let pendingY = 0;
  let spotlitCard = null;

  function clearSpotlight() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    pendingCard = null;
    spotlitCard = null;

    grid.querySelectorAll("[data-voc-feature]").forEach((card) => {
      card.classList.remove("is-spotlit");
      card.style.removeProperty("--voc-spot-x");
      card.style.removeProperty("--voc-spot-y");
    });
  }

  function applySpotlight() {
    rafId = 0;

    if (!enabled || !pendingCard) {
      return;
    }

    const card = pendingCard;
    const x = pendingX;
    const y = pendingY;
    pendingCard = null;

    if (!card.isConnected) {
      clearSpotlight();
      return;
    }

    const rect = card.getBoundingClientRect();

    card.style.setProperty("--voc-spot-x", `${x - rect.left}px`);
    card.style.setProperty("--voc-spot-y", `${y - rect.top}px`);
    card.classList.add("is-spotlit");

    if (spotlitCard && spotlitCard !== card) {
      spotlitCard.classList.remove("is-spotlit");
      spotlitCard.style.removeProperty("--voc-spot-x");
      spotlitCard.style.removeProperty("--voc-spot-y");
    }

    spotlitCard = card;
  }

  function setEnabled(next) {
    if (enabled === next) {
      return;
    }

    enabled = next;

    if (!enabled) {
      clearSpotlight();
    }
  }

  function updateEnabled() {
    setEnabled(finePointer.matches && !reducedMotion.matches);
  }

  function onPointerMove(event) {
    if (!enabled) {
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const card = target.closest("[data-voc-feature]");

    if (!card || !grid.contains(card)) {
      return;
    }

    pendingCard = card;
    pendingX = event.clientX;
    pendingY = event.clientY;

    if (!rafId) {
      rafId = requestAnimationFrame(applySpotlight);
    }
  }

  function onPointerLeave() {
    if (enabled) {
      clearSpotlight();
    }
  }

  function onPointerOut(event) {
    if (!enabled) {
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const card = target.closest("[data-voc-feature]");

    if (!card) {
      return;
    }

    const related = event.relatedTarget;

    if (related instanceof Node && card.contains(related)) {
      return;
    }

    clearSpotlight();
  }

  function subscribe(media, handler) {
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", handler);
    } else if (typeof media.addListener === "function") {
      media.addListener(handler);
    }
  }

  grid.addEventListener("pointermove", onPointerMove, { passive: true });
  grid.addEventListener("pointerleave", onPointerLeave, { passive: true });
  grid.addEventListener("pointerout", onPointerOut, { passive: true });

  subscribe(finePointer, updateEnabled);
  subscribe(reducedMotion, updateEnabled);

  updateEnabled();
  grid.dataset.vocReady = "true";
}