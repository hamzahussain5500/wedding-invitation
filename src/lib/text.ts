// Small, dependency-free text helpers. Safe to use on the server and in the browser.

export type Lang = "en" | "ur";
export const LANGS: Lang[] = ["en", "ur"];

/** A piece of text in both languages. */
export type Bi = { en: string; ur: string };

/** What content.js allows: a plain string (same in both languages) or { en, ur }. */
export type BiInput = string | { en?: string; ur?: string } | null | undefined;

/** True when a value is missing or still the "TBD" placeholder. */
export function isTbd(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === "string") return value.trim() === "" || value.trim().toUpperCase() === "TBD";
  if (typeof value === "object") {
    const en = (value as { en?: unknown }).en;
    return isTbd(typeof en === "string" ? en : undefined);
  }
  return false;
}

/** Normalise a string / {en, ur} value into a full Bi. Missing Urdu falls back to English. */
export function toBi(value: BiInput): Bi {
  if (value == null) return { en: "", ur: "" };
  if (typeof value === "string") return { en: value, ur: value };
  const en = value.en ?? "";
  const ur = value.ur && !isTbd(value.ur) ? value.ur : en;
  return { en, ur };
}

/** Replace {tokens} in a template. Unknown tokens are left untouched. */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? vars[key] : match));
}

/** fill() applied to both languages, with per-language variables. */
export function fillBi(template: Bi, vars: Record<string, Bi | string>): Bi {
  const pick = (lang: Lang) =>
    Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === "string" ? v : v[lang]]));
  return { en: fill(template.en, pick("en")), ur: fill(template.ur, pick("ur")) };
}

/** Arabic-script detection (Urdu, Arabic), used to render names in the Urdu font and RTL. */
export function hasArabicScript(text: string): boolean {
  return /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/.test(text);
}
