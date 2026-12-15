// Date, time and calendar helpers. Pure functions: everything they need is passed in,
// so they never depend on the device's own time zone (a phone in London or Toronto
// still sees Pakistan times, and calendars convert correctly).

import type { Bi } from "./text";

export type CalendarWords = {
  days: { en: string[]; ur: string[] };
  months: { en: string[]; ur: string[] };
  urduPeriods: { from: number; word: string }[];
  urduOClock: string;
  enAm: string;
  enPm: string;
  and?: Bi;
};

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

export function parseDate(date: string): { y: number; m: number; d: number } | null {
  const match = DATE_RE.exec(date.trim());
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  return { y, m, d };
}

export function parseTime(time: string): { h: number; min: number } | null {
  const match = TIME_RE.exec(time.trim());
  return match ? { h: Number(match[1]), min: Number(match[2]) } : null;
}

/** "Friday, 8 January 2027" / "جمعہ، 8 جنوری 2027" */
export function formatDate(date: string, words: CalendarWords): Bi {
  const p = parseDate(date);
  if (!p) return { en: date, ur: date };
  // Day of week of a calendar date does not depend on time zone when computed in UTC.
  const weekday = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  return {
    en: `${words.days.en[weekday]}, ${p.d} ${words.months.en[p.m - 1]} ${p.y}`,
    ur: `${words.days.ur[weekday]}، ${p.d} ${words.months.ur[p.m - 1]} ${p.y}`,
  };
}

/** The pieces of a date for the stationery-style date block: FRIDAY | JANUARY 8 2027 | 6:00 PM. */
export function dateParts(date: string, words: CalendarWords): { weekday: Bi; day: string; month: Bi; year: string } | null {
  const p = parseDate(date);
  if (!p) return null;
  const weekday = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  return {
    weekday: { en: words.days.en[weekday], ur: words.days.ur[weekday] },
    day: String(p.d),
    month: { en: words.months.en[p.m - 1], ur: words.months.ur[p.m - 1] },
    year: String(p.y),
  };
}

/**
 * Several dates in one short line: "3, 8 & 9 January 2027" / "3، 8 اور 9 جنوری 2027".
 * Dates in different months are grouped: "30 December 2026 & 2 January 2027".
 */
export function formatDateList(dates: string[], words: CalendarWords): Bi {
  const parsed = Array.from(new Set(dates))
    .map(parseDate)
    .filter((p): p is { y: number; m: number; d: number } => p !== null)
    .sort((a, b) => a.y - b.y || a.m - b.m || a.d - b.d);
  if (parsed.length === 0) return { en: "", ur: "" };
  const and = words.and ?? { en: "&", ur: "اور" };
  const join = (items: string[], lang: "en" | "ur") => {
    if (items.length === 1) return items[0];
    const comma = lang === "ur" ? "، " : ", ";
    return `${items.slice(0, -1).join(comma)} ${and[lang]} ${items[items.length - 1]}`;
  };
  const groups: { y: number; m: number; days: number[] }[] = [];
  for (const p of parsed) {
    const last = groups[groups.length - 1];
    if (last && last.y === p.y && last.m === p.m) last.days.push(p.d);
    else groups.push({ y: p.y, m: p.m, days: [p.d] });
  }
  const oneYear = groups.every((g) => g.y === groups[0].y);
  const build = (lang: "en" | "ur") => {
    const parts = groups.map((g, i) => {
      const withYear = !oneYear || i === groups.length - 1;
      return `${join(g.days.map(String), lang)} ${words.months[lang][g.m - 1]}${withYear ? ` ${g.y}` : ""}`;
    });
    return join(parts, lang);
  };
  return { en: build("en"), ur: build("ur") };
}

/** "7:30 pm" / "شام 7:30 بجے" */
export function formatTime(time: string, words: CalendarWords): Bi | null {
  const t = parseTime(time);
  if (!t) return null;
  const h12 = t.h % 12 === 0 ? 12 : t.h % 12;
  const mm = String(t.min).padStart(2, "0");
  const en = `${h12}:${mm} ${t.h < 12 ? words.enAm : words.enPm}`;
  const period = [...words.urduPeriods].sort((a, b) => a.from - b.from).filter((p) => p.from <= t.h).pop();
  const urTime = t.min === 0 ? `${h12}` : `${h12}:${mm}`;
  const ur = `${period ? period.word + " " : ""}${urTime} ${words.urduOClock}`.trim();
  return { en, ur };
}

/** Converts a PKT wall-clock date + time into a UTC Date using a fixed offset like "+05:00". */
export function toUtc(date: string, time: string, utcOffset: string): Date | null {
  const p = parseDate(date);
  const t = parseTime(time);
  const off = /^([+-])(\d{2}):(\d{2})$/.exec(utcOffset);
  if (!p || !t || !off) return null;
  const sign = off[1] === "+" ? 1 : -1;
  const offsetMin = sign * (Number(off[2]) * 60 + Number(off[3]));
  return new Date(Date.UTC(p.y, p.m - 1, p.d, t.h, t.min) - offsetMin * 60_000);
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 20270108T140000Z */
export function icsUtcStamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}

export type CalendarEvent = {
  uid: string;
  title: string;
  start: Date;
  end: Date;
  location: string;
  description: string;
  url?: string;
};

/** Start + end in UTC. End defaults to start + 4 hours (also if end is before start). */
export function eventWindow(
  date: string,
  time: string,
  endTime: string | undefined,
  utcOffset: string,
): { start: Date; end: Date } | null {
  const start = toUtc(date, time, utcOffset);
  if (!start) return null;
  let end = endTime ? toUtc(date, endTime, utcOffset) : null;
  // An end time after midnight (e.g. "00:30") belongs to the next day.
  if (end && end <= start) end = new Date(end.getTime() + 24 * 3600_000);
  if (!end || end.getTime() - start.getTime() > 12 * 3600_000) end = new Date(start.getTime() + 4 * 3600_000);
  return { start, end };
}

/** Google Calendar "add event" link. Uses UTC times, so it's right in every time zone. */
export function googleCalendarUrl(ev: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${icsUtcStamp(ev.start)}/${icsUtcStamp(ev.end)}`,
    details: ev.description,
    location: ev.location,
    ctz: "Asia/Karachi",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function icsEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

/** Folds lines to 75 octets as RFC 5545 requires (multi-byte safe). */
function icsFold(line: string): string {
  const encoder = new TextEncoder();
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const len = encoder.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + len > limit) {
      out.push(current);
      current = ch;
      bytes = len;
    } else {
      current += ch;
      bytes += len;
    }
  }
  out.push(current);
  return out.join("\r\n ");
}

/** A complete .ics file. Times are written in UTC ("Z"), which every calendar app understands. */
export function buildIcs(ev: CalendarEvent, now: Date = new Date()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${ev.uid}`,
    `DTSTAMP:${icsUtcStamp(now)}`,
    `DTSTART:${icsUtcStamp(ev.start)}`,
    `DTEND:${icsUtcStamp(ev.end)}`,
    `SUMMARY:${icsEscape(ev.title)}`,
    `LOCATION:${icsEscape(ev.location)}`,
    `DESCRIPTION:${icsEscape(ev.description)}`,
    ...(ev.url ? [`URL:${ev.url}`] : []),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsEscape(ev.title)}`,
    "TRIGGER:-PT3H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(icsFold).join("\r\n") + "\r\n";
}
