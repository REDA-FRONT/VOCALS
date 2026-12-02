/**
 * assets/js/main.js
 *
 * Responsibility: the single script entry point for VOCALIS. Imports the eight
 * feature initializers, marks the document as JS-enabled (`voc-js` on <html>)
 * and runs every initializer in a fail-safe way so that one broken module can
 * never prevent the others from booting.
 *
 * Exported API: none (this file is the entry point, not a module).
 *
 * DOM contract it relies on: sets the global state class `voc-js` on
 * `document.documentElement` (see the runtime state contract). All other DOM
 * hooks belong to the individual initializer modules.
 */

import { initNavigation } from "./navigation.js";
import { initHero } from "./hero.js";
import { initMotion } from "./motion.js";
import { initFeatures } from "./features.js";
import { initProcess } from "./process.js";
import { initFAQ } from "./faq.js";
import { initContact } from "./contact.js";
import { initPerformance } from "./performance.js";

/** Guards against double booting (second module evaluation, stray call). */
let hasBooted = false;

/**
 * Marks the document as JS-enabled and runs every initializer in order.
 * Each initializer is isolated so a failure is reported but never fatal.
 */
function boot() {
  if (hasBooted) {
    return;
  }
  hasBooted = true;

  document.documentElement.classList.add("voc-js");

  const initializers = [
    ["initNavigation", initNavigation],
    ["initHero", initHero],
    ["initMotion", initMotion],
    ["initFeatures", initFeatures],
    ["initProcess", initProcess],
    ["initFAQ", initFAQ],
    ["initContact", initContact],
    ["initPerformance", initPerformance],
  ];

  for (const [name, initialize] of initializers) {
    try {
      initialize();
    } catch (error) {
      console.warn("[VOCALIS] " + name + " failed to initialise:", error);
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}