/**
 * assets/js/contact.js
 * Applies Instagram and email configuration to every contact entry point,
 * handles the unconfigured-email state gracefully, and sets the dynamic year.
 * Exports: initContact()
 * Relies on: config.js exports and the contact / dock / footer data hooks.
 */

import { BRAND_NAME, INSTAGRAM_URL, BUSINESS_EMAIL, EMAIL_PLACEHOLDER } from "./config.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value) {
  if (typeof value !== "string") return false;
  const email = value.trim();
  if (!email || email === EMAIL_PLACEHOLDER) return false;
  if (/\s/.test(email)) return false;
  return EMAIL_PATTERN.test(email);
}

function isSafeHttpsUrl(value) {
  if (typeof value !== "string" || !value) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

export function initContact() {
  const root = document.documentElement;
  if (root.dataset.vocContactInit === "true") return;
  root.dataset.vocContactInit = "true";

  applyInstagram();
  if (isValidEmail(BUSINESS_EMAIL)) applyEmailConfigured();
  else applyEmailUnconfigured();
  applyYear();
}

function applyInstagram() {
  if (!isSafeHttpsUrl(INSTAGRAM_URL)) return;
  all("[data-voc-instagram-link]").forEach((link) => {
    link.setAttribute("href", INSTAGRAM_URL);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  });
}

function applyEmailConfigured() {
  const email = BUSINESS_EMAIL.trim();
  const href = "mailto:" + email + "?subject=" + encodeURIComponent(BRAND_NAME + " project enquiry");

  all("[data-voc-email-link]").forEach((link) => {
    link.setAttribute("href", href);
    link.removeAttribute("aria-disabled");
    link.removeAttribute("role");
    link.removeAttribute("aria-describedby");
  });

  all("[data-voc-email-text]").forEach((node) => {
    node.textContent = email;
  });

  all("[data-voc-email-item]").forEach((item) => {
    item.hidden = false;
  });

  all("[data-voc-email-card]").forEach((card) => {
    card.dataset.vocEmailState = "configured";
  });

  const cardLink = document.querySelector(".voc-contact-card--email [data-voc-email-link]");
  if (cardLink) cardLink.textContent = "Write to " + email;

  all("[data-voc-email-status]").forEach((status) => {
    status.hidden = true;
  });

  all("[data-voc-start-project]").forEach((link) => {
    link.setAttribute("href", href);
    link.removeAttribute("target");
  });
}

function applyEmailUnconfigured() {
  const links = all("[data-voc-email-link]");

  all("[data-voc-email-item]").forEach((item) => {
    item.hidden = true;
  });

  all("[data-voc-email-card]").forEach((card) => {
    card.dataset.vocEmailState = "unconfigured";
  });

  links.forEach((link) => {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
  });
}

function applyYear() {
  const year = String(new Date().getFullYear());
  all("[data-voc-year]").forEach((node) => {
    node.textContent = year;
  });
}