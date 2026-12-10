// Link + WhatsApp message builders for the "Send invites" page. Browser-safe.

import type { Lang } from "./text";

export type Side = "groom" | "bride";

export function buildInviteLink(opts: {
  siteUrl: string;
  code: string;
  name: string;
  side: Side;
  lang?: Lang;
  defaultLang?: Lang;
}): string {
  const params = new URLSearchParams();
  const name = opts.name.trim();
  if (name) params.set("to", name);
  if (opts.side === "bride") params.set("from", "bride");
  if (opts.lang && opts.lang !== (opts.defaultLang ?? "en")) params.set("lang", opts.lang);
  const query = params.toString(); // URLSearchParams encodes spaces as "+", Urdu as %XX
  return `${opts.siteUrl.replace(/\/+$/, "")}/i/${opts.code}${query ? `?${query}` : ""}`;
}

/** Inserts the family name into a template; with no name, "{name}" and the space before it disappear. */
export function applyName(template: string, name: string): string {
  const clean = name.trim();
  return clean ? template.replace(/\{name\}/g, clean) : template.replace(/\s?\{name\}/g, "");
}

export type MessageLanguages = "both" | "en" | "ur";

export function buildShareMessage(opts: {
  templates: { en: string; ur: string };
  name: string;
  link: string;
  languages: MessageLanguages;
}): string {
  const parts: string[] = [];
  if (opts.languages !== "ur") parts.push(applyName(opts.templates.en, opts.name));
  if (opts.languages !== "en") parts.push(applyName(opts.templates.ur, opts.name));
  parts.push(opts.link);
  return parts.join("\n\n");
}

/** Opens WhatsApp with the message ready; the sender then picks the contact. */
export function whatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/** Click-to-chat link for a contact. Accepts "+92 300 1234567" or "923001234567". */
export function whatsappChatUrl(number: string): string | null {
  const digits = number.replace(/\D/g, "").replace(/^00/, "");
  return digits.length >= 10 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}
