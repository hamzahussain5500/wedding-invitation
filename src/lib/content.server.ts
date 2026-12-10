// The ONLY module that reads content.js. It is server-only on purpose: if any
// browser code imported content.js, every level code (and therefore every event)
// would be readable in the public JavaScript. Components receive just the slice
// of content their guest is allowed to see. `npm run build` double-checks this
// (scripts/check-leaks.mjs).
import "server-only";

import * as content from "@content";

import { eventWindow, formatDate, formatTime, googleCalendarUrl, type CalendarWords } from "./format";
import { sanitizeName } from "./name";
import { whatsappChatUrl, type Side } from "./share";
import { fill, fillBi, isTbd, toBi, type Bi, type BiInput, type Lang } from "./text";

/* ----------------------------------------------------------------------------
 * Loose shape of content.js (it is plain JS so non-developers can edit it).
 * -------------------------------------------------------------------------- */
type EventInput = {
  name: BiInput;
  date: string;
  time?: string;
  endTime?: string;
  venue?: BiInput;
  mapUrl?: string;
  extraTimes?: { label: BiInput; time?: string }[];
  dressCode?: BiInput;
  dressColours?: { name: BiInput; hex: string }[];
  image?: string | null;
  sticker?: string | null;
  door?: string | null;
  border?: string | null;
  colour?: { accent?: string; paper?: string; tint?: string; wash?: string; glow?: string };
  lights?: boolean;
};
type HostInput = {
  enabled?: boolean;
  wording: { en: string[]; ur: string[] };
  signOff?: BiInput;
  contacts?: { name: BiInput; relation?: BiInput; whatsapp?: string }[];
  shareMessage: { en: string; ur: string };
};
type Content = {
  site: {
    url: string;
    defaultLanguage: string;
    timeZone: string;
    utcOffset: string;
    city: BiInput;
    dateLine: BiInput;
    music: { src: string; credit?: string; autoplay?: boolean } | null;
  };
  couple: { groom: BiInput; bride: BiInput; monogram: { groom: string; bride: string } };
  bismillah: string;
  art: Art;
  events: Record<string, EventInput>;
  levels: Record<string, { label: string; events: string[] }>;
  hosts: Record<Side, HostInput>;
  notes?: { title: BiInput; body: BiInput }[];
  footer: { dua: BiInput; thanks: BiInput };
  ui: Record<string, BiInput>;
  calendarWords: CalendarWords;
};

export type Art = {
  openingBackdrop: string;
  doors: string;
  curtain: string;
  heroBackground: string;
  archFrame: string;
  moon: string;
  bougainvillea: string;
  goldLeaf: string;
  star: string;
  gajra: string;
  medallion: string;
  ribbon: string;
  paperBorder: string;
  peacock: string;
  cardDoors: string;
  eventsBackground: string;
  footerBackground: string;
  diyas: string;
};

const C = content as unknown as Content;

export type UiKey = keyof typeof content.ui;
export type Ui = Record<UiKey, Bi>;

export type EventView = {
  id: string;
  name: Bi;
  date: Bi;
  time: Bi | null;
  extraTimes: { label: Bi; time: Bi }[];
  venue: Bi | null;
  city: Bi;
  mapUrl: string | null;
  dressCode: Bi | null;
  swatches: { name: Bi; hex: string }[];
  image: string | null;
  sticker: string | null;
  door: string | null;
  border: string | null;
  accent: string;
  paper: string;
  tint: string;
  wash: string;
  glow: string;
  lights: boolean;
  calendar: { google: string; ics: string } | null;
};

export type ContactView = { name: Bi; relation: Bi | null; href: string; tel: string };

export type WordingLine = { text: string; isName: boolean };

export type InviteView = {
  initialLang: Lang;
  side: Side;
  guestName: string | null;
  couple: CoupleView;
  bismillah: string;
  dateLine: Bi;
  wording: { en: WordingLine[]; ur: WordingLine[] };
  signOff: Bi | null;
  events: EventView[];
  notes: { title: Bi; body: Bi }[];
  contacts: ContactView[];
  footer: { dua: Bi; thanks: Bi };
  music: { src: string; credit: string; autoplay: boolean } | null;
  art: Art;
  ui: Ui;
};

export type CoupleView = { groom: Bi; bride: Bi; initials: [string, string] };

/* ---------------------------------------------------------------------------- */

export const defaultLang: Lang = C.site.defaultLanguage === "ur" ? "ur" : "en";

export function getUi(): Ui {
  return Object.fromEntries(Object.entries(C.ui).map(([k, v]) => [k, toBi(v)])) as Ui;
}

/** Artwork paths (decorative only; safe for the generic home page). */
export function getArt(): Art {
  return C.art;
}

export function getCouple(): CoupleView {
  return {
    groom: toBi(C.couple.groom),
    bride: toBi(C.couple.bride),
    initials: [C.couple.monogram.groom, C.couple.monogram.bride],
  };
}

export function getDateLine(): Bi {
  return toBi(C.site.dateLine);
}

export function parseLang(raw: unknown): Lang {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === "ur" || v === "en" ? v : defaultLang;
}

/** Bride side only if asked for AND enabled; otherwise groom. */
export function parseSide(raw: unknown): Side {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === "bride" && C.hosts.bride?.enabled ? "bride" : "groom";
}

export function isValidCode(code: string): boolean {
  return Object.prototype.hasOwnProperty.call(C.levels, code);
}

function ok(v: string | undefined): v is string {
  return typeof v === "string" && !isTbd(v);
}

function buildEvent(id: string, code: string): EventView | null {
  const e = C.events[id];
  if (!e) return null;
  const name = toBi(e.name);
  const city = toBi(C.site.city);
  const venue = isTbd(e.venue) ? null : toBi(e.venue);
  const mapUrl = ok(e.mapUrl) && /^https:\/\//.test(e.mapUrl) ? e.mapUrl : null;
  const time = ok(e.time) ? formatTime(e.time, C.calendarWords) : null;

  let calendar: EventView["calendar"] = null;
  const window = ok(e.time) ? eventWindow(e.date, e.time, ok(e.endTime) ? e.endTime : undefined, C.site.utcOffset) : null;
  if (window) {
    const couple = getCouple();
    const location = venue ? `${venue.en}, ${city.en}` : city.en;
    calendar = {
      google: googleCalendarUrl({
        uid: "",
        title: `${name.en}: ${couple.groom.en} & ${couple.bride.en}`,
        start: window.start,
        end: window.end,
        location,
        description: mapUrl ? `Map: ${mapUrl}` : "",
      }),
      ics: `/api/calendar/${code}/${id}`,
    };
  }

  return {
    id,
    name,
    date: formatDate(e.date, C.calendarWords),
    time,
    extraTimes: (e.extraTimes ?? [])
      .filter((x) => ok(x.time))
      .map((x) => ({ label: toBi(x.label), time: formatTime(x.time as string, C.calendarWords) }))
      .filter((x): x is { label: Bi; time: Bi } => x.time !== null),
    venue,
    city,
    mapUrl,
    dressCode: isTbd(e.dressCode) ? null : toBi(e.dressCode),
    swatches: (e.dressColours ?? [])
      .filter((c) => /^#[0-9a-fA-F]{6}$/.test(c?.hex ?? ""))
      .map((c) => ({ name: toBi(c.name), hex: c.hex })),
    image: typeof e.image === "string" && e.image.startsWith("/") ? e.image : null,
    sticker: typeof e.sticker === "string" && e.sticker.startsWith("/") ? e.sticker : null,
    door: typeof e.door === "string" && e.door.startsWith("/") ? e.door : null,
    border: typeof e.border === "string" && e.border.startsWith("/") ? e.border : null,
    accent: e.colour?.accent ?? "#7C5A17",
    paper: e.colour?.paper ?? "#F4E6C8",
    tint: e.colour?.tint ?? "#F4ECDC",
    wash: e.colour?.wash ?? "#EAD8B4",
    glow: e.colour?.glow ?? "#E8C27A",
    lights: e.lights === true,
    calendar,
  };
}

function buildWording(lines: string[], lang: Lang, couple: CoupleView): WordingLine[] {
  const vars = { groom: couple.groom[lang], bride: couple.bride[lang] };
  return lines.map((line) => ({ text: fill(line, vars), isName: /^\s*\{(groom|bride)\}\s*$/.test(line) }));
}

/** Everything one guest's invitation needs, or null for an unknown code. */
export function getInvite(code: string, query: Record<string, string | string[] | undefined>): InviteView | null {
  if (!isValidCode(code)) return null;
  const side = parseSide(query.from);
  const host = C.hosts[side];
  const couple = getCouple();

  const contacts: ContactView[] = (host.contacts ?? [])
    .map((c) => {
      const href = ok(c.whatsapp) ? whatsappChatUrl(c.whatsapp) : null;
      if (!href) return null;
      const tel = `tel:+${href.replace("https://wa.me/", "")}`;
      return { name: toBi(c.name), relation: isTbd(c.relation) ? null : toBi(c.relation), href, tel };
    })
    .filter((c): c is ContactView => c !== null)
    .slice(0, 2);

  return {
    initialLang: parseLang(query.lang),
    side,
    guestName: sanitizeName(query.to),
    couple,
    bismillah: C.bismillah,
    dateLine: getDateLine(),
    wording: { en: buildWording(host.wording.en, "en", couple), ur: buildWording(host.wording.ur, "ur", couple) },
    signOff: isTbd(host.signOff) ? null : toBi(host.signOff),
    events: C.levels[code].events.map((id) => buildEvent(id, code)).filter((e): e is EventView => e !== null),
    notes: (C.notes ?? []).filter((n) => !isTbd(n.body)).map((n) => ({ title: toBi(n.title), body: toBi(n.body) })),
    contacts,
    footer: { dua: toBi(C.footer.dua), thanks: toBi(C.footer.thanks) },
    music: C.site.music && ok(C.site.music.src) ? { src: C.site.music.src, credit: C.site.music.credit ?? "", autoplay: C.site.music.autoplay !== false } : null,
    art: C.art,
    ui: getUi(),
  };
}

/** Data for the .ics download; only for an event that belongs to that code's level. */
export function getCalendarEvent(code: string, eventId: string) {
  if (!isValidCode(code) || !C.levels[code].events.includes(eventId)) return null;
  const e = C.events[eventId];
  if (!e || !ok(e.time)) return null;
  const window = eventWindow(e.date, e.time, ok(e.endTime) ? e.endTime : undefined, C.site.utcOffset);
  if (!window) return null;
  const couple = getCouple();
  const name = toBi(e.name);
  const city = toBi(C.site.city);
  const venue = isTbd(e.venue) ? null : toBi(e.venue);
  const mapUrl = ok(e.mapUrl) ? e.mapUrl : undefined;
  return {
    uid: `${eventId}-${e.date}@wedding-invitation`,
    title: `${name.en}: ${couple.groom.en} & ${couple.bride.en}`,
    start: window.start,
    end: window.end,
    location: venue ? `${venue.en}, ${city.en}` : city.en,
    description: [`${name.en} (${couple.groom.en} & ${couple.bride.en})`, mapUrl ? `Map: ${mapUrl}` : ""].filter(Boolean).join("\n"),
    url: mapUrl,
    filename: `${eventId}.ics`,
  };
}

/** Text for link previews (WhatsApp, etc.). */
export function getPreviewText(view: InviteView): { title: string; description: string } {
  const lang = view.initialLang;
  const ui = view.ui;
  const greeting = view.guestName ? fill(ui.greeting[lang], { name: view.guestName }) : ui.greetingFallback[lang];
  const title = fill(ui.previewTitle[lang], { greeting });
  const description = fillBi(ui.previewDescription, {
    groom: view.couple.groom,
    bride: view.couple.bride,
    dateLine: view.dateLine,
  })[lang];
  return { title, description };
}

/* ----------------------------------------------------------------------------
 * Send-invites page
 * -------------------------------------------------------------------------- */
export type SenderOptions = {
  configuredUrl: string | null;
  defaultLang: Lang;
  sides: { id: Side; label: string; enabled: boolean; shareMessage: { en: string; ur: string } }[];
  levels: { code: string; label: string; events: string[] }[];
};

export function getSenderOptions(): SenderOptions {
  return {
    configuredUrl: isTbd(C.site.url) ? null : C.site.url.replace(/\/+$/, ""),
    defaultLang,
    sides: (["groom", "bride"] as Side[]).map((id) => ({
      id,
      label: id === "groom" ? "Groom's side" : "Bride's side",
      enabled: id === "groom" ? true : Boolean(C.hosts.bride?.enabled),
      shareMessage: C.hosts[id].shareMessage,
    })),
    levels: Object.entries(C.levels).map(([code, l]) => ({
      code,
      label: l.label,
      events: l.events.map((id) => toBi(C.events[id]?.name).en),
    })),
  };
}

export function getConfiguredSiteUrl(): string | null {
  return isTbd(C.site.url) ? null : C.site.url.replace(/\/+$/, "");
}
