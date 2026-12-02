/**
 * assets/js/motion.js
 * Responsibility: IntersectionObserver-based progressive reveal that never leaves content hidden if anything fails.
 * Exported API: initMotion()
 * DOM contract: html.voc-motion-ready, [data-voc-reveal], .is-visible
 */

export function initMotion() {
  const root = document.documentElement;

  if (root.dataset.vocMotionInit === "true") {
    return;
  }

  root.dataset.vocMotionInit = "true";

  const elements = Array.from(document.querySelectorAll("[data-voc-reveal]"));

  if (!elements.length) {
    return;
  }

  function revealAll() {
    elements.forEach((element) => {
      element.classList.add("is-visible");
    });
  }

  if (!("IntersectionObserver" in window) || typeof window.matchMedia !== "function") {
    revealAll();
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (reducedMotion.matches) {
    revealAll();
    return;
  }

  let observer;

  try {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    root.classList.add("voc-motion-ready");
  } catch {
    revealAll();
    return;
  }

  const handleReducedMotionChange = (event) => {
    if (event.matches) {
      observer.disconnect();
      revealAll();
    }
  };

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", handleReducedMotionChange);
  } else if (typeof reducedMotion.addListener === "function") {
    reducedMotion.addListener(handleReducedMotionChange);
  }

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      revealAll();
    }
  });
}