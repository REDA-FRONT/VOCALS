/**
 * assets/js/config.js
 *
 * Responsibility:
 * Central, side-effect-free configuration constants for VOCALIS brand and
 * contact details. This module performs no DOM work, makes no network
 * requests, and produces no side effects; it only declares immutable values
 * that other modules import.
 *
 * Exported API (exactly four named constants, no default export):
 *   BRAND_NAME        — the brand wordmark used across the site.
 *   INSTAGRAM_URL     — the single Instagram destination (@reda_mhmd.co).
 *   BUSINESS_EMAIL    — the business email address (placeholder until replaced).
 *   EMAIL_PLACEHOLDER — the sentinel value that marks BUSINESS_EMAIL as unset.
 *
 * DOM contract:
 *   None. This file deliberately does not query, read, or mutate the DOM.
 *   It is consumed only by assets/js/contact.js, which applies these values to
 *   the contact links, the contact cards, the dock, and the footer.
 *
 * Truthfulness:
 *   VOCALIS is a fictional portfolio concept and visual demonstration. No
 *   real email address is invented here; the business email is a placeholder
 *   that the site owner must replace before email actions become available.
 */

/**
 * The brand wordmark. Matches the header and footer wordmark copy.
 */
export const BRAND_NAME = "VOCALIS";

/**
 * The single Instagram destination for the project (@reda_mhmd.co).
 * Used by the hero-independent contact CTAs, the Instagram contact card,
 * the floating contact dock, and the footer contact column.
 */
export const INSTAGRAM_URL = "https://www.instagram.com/reda_mhmd.co/";

/**
 * The business email address.
 *
 * IMPORTANT — HOW TO ENABLE EMAIL ACTIONS:
 * To enable the email actions, replace the BUSINESS_EMAIL value with a real
 * address. While BUSINESS_EMAIL equals EMAIL_PLACEHOLDER (or is not a valid
 * email address), email actions stay hidden/disabled: the email contact card
 * shows its "unavailable" state, and the dock/footer email entries remain
 * hidden. Never invent an email address for this project.
 */
export const BUSINESS_EMAIL = "REPLACE_WITH_REAL_BUSINESS_EMAIL";

/**
 * The sentinel value that marks BUSINESS_EMAIL as not yet configured.
 * Must stay identical to the placeholder value above so that contact.js can
 * detect the unconfigured state with a simple string comparison.
 */
export const EMAIL_PLACEHOLDER = "REPLACE_WITH_REAL_BUSINESS_EMAIL";