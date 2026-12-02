/**
 * assets/js/faq.js
 * Accessible FAQ accordion: native buttons, ARIA state management and keyboard navigation.
 * Exports: initFAQ()
 * Relies on: [data-voc-faq], [data-voc-faq-item], .voc-faq__trigger, .voc-faq__panel,
 * .voc-faq__list; contact.css collapse rules scoped to .voc-faq[data-voc-ready="true"].
 */

const TRIGGER_SELECTOR = ".voc-faq__trigger";
const LIST_SELECTOR = ".voc-faq__list";
const PANEL_SELECTOR = ".voc-faq__panel";

let warned = false;

export function initFAQ() {
  const roots = Array.from(document.querySelectorAll("[data-voc-faq]"));
  roots.forEach((root) => initRoot(root));
}

function initRoot(root) {
  if (!root || root.dataset.vocReady === "true") return;

  const items = Array.from(root.querySelectorAll("[data-voc-faq-item]"));
  if (!items.length) return;

  const list = root.querySelector(LIST_SELECTOR) || root;
  const records = [];

  items.forEach((item) => {
    const trigger = item.querySelector(TRIGGER_SELECTOR);
    const panelId = trigger ? trigger.getAttribute("aria-controls") : null;
    const panel = panelId ? document.getElementById(panelId) : null;
    const paired =
      Boolean(trigger) &&
      Boolean(panel) &&
      item.contains(panel) &&
      Boolean(trigger.id) &&
      panel.getAttribute("aria-labelledby") === trigger.id &&
      panel.classList.contains(PANEL_SELECTOR.replace(".", ""));

    if (!paired) {
      warnOnce();
      return;
    }
    records.push({ item, trigger, panel });
  });

  if (!records.length) return;

  const setOpen = (record, open) => {
    record.trigger.setAttribute("aria-expanded", String(open));
    record.item.classList.toggle("is-open", open);
  };

  const openOnly = (record) => {
    records.forEach((entry) => setOpen(entry, entry === record));
  };

  const onClick = (event) => {
    const target = event.target instanceof Element ? event.target.closest(TRIGGER_SELECTOR) : null;
    if (!target || !list.contains(target)) return;
    const record = records.find((entry) => entry.trigger === target);
    if (!record) return;
    const isOpen = record.trigger.getAttribute("aria-expanded") === "true";
    records.forEach((entry) => setOpen(entry, !isOpen && entry === record));
  };

  const onKeyDown = (event) => {
    const target = event.target instanceof Element ? event.target.closest(TRIGGER_SELECTOR) : null;
    if (!target) return;
    const index = records.findIndex((entry) => entry.trigger === target);
    if (index < 0) return;

    let next = -1;
    switch (event.key) {
      case "ArrowDown":
        next = (index + 1) % records.length;
        break;
      case "ArrowUp":
        next = (index - 1 + records.length) % records.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = records.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    records[next].trigger.focus();
  };

  const openFromHash = () => {
    const hash = window.location.hash ? window.location.hash.slice(1) : "";
    if (!hash) return;
    const record = records.find((entry) => entry.trigger.id === hash || entry.panel.id === hash);
    if (record) openOnly(record);
  };

  setOpen(records[0], true);
  records.forEach((entry, index) => {
    if (index > 0) setOpen(entry, false);
  });

  list.addEventListener("click", onClick);
  list.addEventListener("keydown", onKeyDown);
  openFromHash();

  root.dataset.vocReady = "true";
}

function warnOnce() {
  if (warned) return;
  warned = true;
  console.warn("faq.js: an FAQ trigger/panel pair is incomplete; the item was skipped.");
}