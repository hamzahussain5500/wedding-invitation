// Turns the raw ?to= value into a safe, tidy display name.
// React escapes text when rendering, so HTML can never be injected. This also
// removes invisible control and bidi-override characters (which could flip or
// spoof text), collapses whitespace and limits the length.

const MAX_CHARS = 60;

// C0/C1 controls, plus bidi embeddings/overrides/isolates (U+202A–U+202E, U+2066–U+2069)
// and LRM/RLM/ALM. Zero-width non-joiner (U+200C) is KEPT: Urdu spelling uses it.
const UNSAFE = /[\u0000-\u001F\u007F-\u009F؜‎‏‪-‮⁦-⁩﻿]/g;

export function sanitizeName(raw: string | string[] | undefined | null): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return null;
  let name = value.normalize("NFC").replace(UNSAFE, "").replace(/\s+/g, " ").trim();
  // Count by code points so Urdu / emoji are not cut in half.
  const chars = Array.from(name);
  if (chars.length > MAX_CHARS) name = chars.slice(0, MAX_CHARS).join("").trim();
  return name.length > 0 ? name : null;
}
