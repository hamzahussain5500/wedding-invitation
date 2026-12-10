// Checks content.js and returns { errors, warnings } in plain English.
// Errors stop the build (the site would be broken). Warnings are reminders
// of placeholders that must be replaced before launch.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const GUESSABLE = new Set(["a", "b", "c", "nikkah", "nikah", "baraat", "barat", "walima", "valima", "all", "family", "friends", "test", "invite", "vip", "level-a", "level-b", "level-c"]);

const isTbd = (v) => v == null || (typeof v === "string" && (v.trim() === "" || v.trim().toUpperCase() === "TBD")) || (typeof v === "object" && !Array.isArray(v) && isTbd(v.en));

function validDate(s) {
  if (typeof s !== "string" || !DATE_RE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Collects every string in the content (for placeholder scanning and font subsetting). */
export function collectStrings(value, path = "", out = []) {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => collectStrings(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) collectStrings(v, path ? `${path}.${k}` : k, out);
  return out;
}

/**
 * @param {object} c the content module
 * @param {{ fileExists?: (publicPath: string) => boolean }} [opts]
 *   fileExists: when given, every picture / music path in content.js is checked to exist in public/.
 */
export function validateContent(c, opts = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);

  for (const key of ["site", "art", "couple", "bismillah", "events", "levels", "hosts", "footer", "ui", "calendarWords"]) {
    if (c[key] === undefined) err(`"export const ${key}" is missing from content.js.`);
  }
  if (errors.length) return { errors, warnings };

  // Site
  if (isTbd(c.site.url)) warn('site.url is still "TBD": set it to the final web address before sending invites.');
  else if (!/^https:\/\/[^\s/]+$/.test(String(c.site.url).replace(/\/+$/, ""))) err(`site.url must look like "https://example.com" (got "${c.site.url}").`);
  if (!["en", "ur"].includes(c.site.defaultLanguage)) err('site.defaultLanguage must be "en" or "ur".');
  if (c.site.utcOffset !== "+05:00") warn(`site.utcOffset is "${c.site.utcOffset}"; Pakistan time is "+05:00".`);

  // Events
  for (const [id, e] of Object.entries(c.events)) {
    const where = `events.${id}`;
    if (!/^[a-z][a-z0-9-]*$/.test(id)) err(`${where}: event ids must be lowercase letters/numbers (got "${id}").`);
    if (!validDate(e.date)) err(`${where}.date "${e.date}" is not a real date in YYYY-MM-DD form.`);
    for (const f of ["time", "endTime"]) {
      if (e[f] !== undefined && !isTbd(e[f]) && !TIME_RE.test(e[f])) err(`${where}.${f} "${e[f]}" must be 24-hour "HH:MM" (e.g. "19:30") or "TBD".`);
    }
    if (isTbd(e.time)) warn(`${where}.time is "TBD" (guests see "Time to be confirmed"; no calendar button).`);
    if (isTbd(e.venue)) warn(`${where}.venue is "TBD" (guests see "Venue to be confirmed").`);
    if (isTbd(e.mapUrl)) warn(`${where}.mapUrl is "TBD" (no map button).`);
    else if (!/^https:\/\//.test(e.mapUrl)) err(`${where}.mapUrl must start with https:// (got "${e.mapUrl}").`);
    (e.extraTimes ?? []).forEach((x, i) => {
      if (!isTbd(x.time) && !TIME_RE.test(x.time)) err(`${where}.extraTimes[${i}].time "${x.time}" must be "HH:MM" or "TBD".`);
    });
    if (e.image != null && !String(e.image).startsWith("/")) err(`${where}.image must be a path in public/, like "/art/nikkah.webp", or null.`);
    (e.dressColours ?? []).forEach((sw, i) => {
      if (!sw || !HEX_RE.test(sw.hex ?? "")) err(`${where}.dressColours[${i}].hex must be a colour like "#9CAF88".`);
    });
    for (const f of ["accent", "paper", "tint", "wash", "glow"]) {
      if (e.colour?.[f] && !HEX_RE.test(e.colour[f])) err(`${where}.colour.${f} must be a colour like "#8E1B2A".`);
    }
  }

  // Levels
  const codes = Object.keys(c.levels);
  if (codes.length === 0) err("levels: add at least one invite level.");
  for (const [code, level] of Object.entries(c.levels)) {
    if (!/^[a-z0-9]{5,16}$/.test(code)) err(`levels: code "${code}" must be 5–16 lowercase letters/digits. Run "npm run new-code" for a random one.`);
    if (GUESSABLE.has(code.toLowerCase())) err(`levels: code "${code}" is guessable. Use a random code ("npm run new-code").`);
    if (!Array.isArray(level.events) || level.events.length === 0) err(`levels.${code}.events must list at least one event.`);
    for (const id of level.events ?? []) if (!c.events[id]) err(`levels.${code} lists "${id}", which is not an event in "events".`);
  }

  // Hosts
  for (const side of ["groom", "bride"]) {
    const h = c.hosts[side];
    if (!h) { err(`hosts.${side} is missing.`); continue; }
    if (side === "bride" && !h.enabled) { warn("hosts.bride.enabled is false: links with &from=bride show the groom-side wording."); continue; }
    if (!Array.isArray(h.wording?.en) || !Array.isArray(h.wording?.ur)) err(`hosts.${side}.wording needs en: [...] and ur: [...] lists of lines.`);
    if (!h.shareMessage?.en || !h.shareMessage?.ur) err(`hosts.${side}.shareMessage needs both en and ur text.`);
    const contacts = h.contacts ?? [];
    if (contacts.length > 2) warn(`hosts.${side}.contacts has ${contacts.length} entries; only the first two are shown.`);
    contacts.forEach((ct, i) => {
      if (isTbd(ct.whatsapp)) warn(`hosts.${side}.contacts[${i}].whatsapp is "TBD" (this contact is hidden).`);
      else {
        const digits = String(ct.whatsapp).replace(/\D/g, "").replace(/^00/, "");
        if (digits.length < 10 || digits.length > 15) err(`hosts.${side}.contacts[${i}].whatsapp "${ct.whatsapp}" should be an international number like "923001234567".`);
        else if (digits.startsWith("0")) err(`hosts.${side}.contacts[${i}].whatsapp must start with the country code (92…), not 0.`);
      }
    });
  }

  if (c.notes !== undefined && !Array.isArray(c.notes)) err("notes must be a list: [] or [{ title: {...}, body: {...} }].");
  (Array.isArray(c.notes) ? c.notes : []).forEach((n, i) => {
    if (!n || !n.body) err(`notes[${i}] needs a body: { en: "...", ur: "..." }.`);
  });

  if (c.site.music && !isTbd(c.site.music.src) && !String(c.site.music.src).startsWith("/")) err('site.music.src must be a path inside /public, like "/music/track.mp3".');

  // Placeholders still to replace
  const placeholders = collectStrings(c).filter(([, s]) => /\[[^\]]+\]/.test(s));
  if (placeholders.length) warn(`${placeholders.length} text(s) still contain [placeholders], e.g. ${placeholders.slice(0, 3).map(([p]) => p).join(", ")}.`);

  // Pictures and music referenced from content.js must exist in public/
  if (opts.fileExists) {
    const refs = [];
    for (const [k, p] of Object.entries(c.art ?? {})) refs.push([`art.${k}`, p]);
    for (const [id, e] of Object.entries(c.events ?? {})) {
      if (e.image) refs.push([`events.${id}.image`, e.image]);
      if (e.sticker) refs.push([`events.${id}.sticker`, e.sticker]);
      if (e.door) refs.push([`events.${id}.door`, e.door]);
      if (e.border) refs.push([`events.${id}.border`, e.border]);
    }
    if (c.site?.music && !isTbd(c.site.music.src)) refs.push(["site.music.src", c.site.music.src]);
    for (const [where, p] of refs) {
      if (typeof p !== "string" || !p.startsWith("/")) err(`${where} must be a path inside public/, like "/art/picture.webp".`);
      else if (!opts.fileExists(p)) err(`${where}: file "public${p}" does not exist. Check the spelling or add the file.`);
    }
  }

  return { errors, warnings };
}
