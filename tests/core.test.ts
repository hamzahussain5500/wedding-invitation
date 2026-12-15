import { describe, expect, it } from "vitest";

import * as content from "../content.js";
import { validateContent } from "../scripts/lib/validate-content.mjs";
import { getCalendarEvent, getInvite, parseSide } from "@/lib/content.server";
import { buildIcs, eventWindow, formatDate, formatDateList, formatTime, googleCalendarUrl, toUtc } from "@/lib/format";
import { sanitizeName } from "@/lib/name";
import { buildInviteLink, buildShareMessage, whatsappChatUrl, whatsappShareUrl } from "@/lib/share";

const words = content.calendarWords;
const codeFor = (events: string[]) =>
  Object.entries(content.levels).find(([, l]) => l.events.join() === events.join())![0];

describe("dates and times (PKT)", () => {
  it("names the right weekday", () => {
    expect(formatDate("2027-01-03", words).en).toBe("Sunday, 3 January 2027");
    expect(formatDate("2027-01-08", words).en).toBe("Friday, 8 January 2027");
    expect(formatDate("2027-01-09", words).en).toBe("Saturday, 9 January 2027");
    expect(formatDate("2027-01-08", words).ur).toBe("جمعہ، 8 جنوری 2027");
  });
  it("formats times in both languages", () => {
    expect(formatTime("19:30", words)).toEqual({ en: "7:30 pm", ur: "شام 7:30 بجے" });
    expect(formatTime("21:00", words)?.ur).toBe("رات 9 بجے");
    expect(formatTime("16:00", words)?.ur).toBe("سہ پہر 4 بجے");
    expect(formatTime("12:00", words)?.en).toBe("12:00 pm");
    expect(formatTime("17:00", words)?.ur).toBe("شام 5 بجے");
    expect(formatTime("TBD", words)).toBeNull();
  });
  it("lists a guest's own dates in one short line", () => {
    expect(formatDateList(["2027-01-09", "2027-01-03", "2027-01-08"], words)).toEqual({ en: "3, 8 & 9 January 2027", ur: "3، 8 اور 9 جنوری 2027" });
    expect(formatDateList(["2027-01-09"], words).en).toBe("9 January 2027");
    expect(formatDateList(["2026-12-30", "2027-01-02"], words).en).toBe("30 December 2026 & 2 January 2027");
  });
  it("converts PKT to UTC with a fixed +05:00 offset", () => {
    expect(toUtc("2027-01-08", "19:30", "+05:00")?.toISOString()).toBe("2027-01-08T14:30:00.000Z");
  });
  it("defaults to a 4 hour event and handles end times after midnight", () => {
    const w = eventWindow("2027-01-08", "20:00", undefined, "+05:00")!;
    expect(w.end.getTime() - w.start.getTime()).toBe(4 * 3600_000);
    const late = eventWindow("2027-01-08", "20:00", "00:30", "+05:00")!;
    expect(late.end.toISOString()).toBe("2027-01-08T19:30:00.000Z");
  });
});

describe("calendar files", () => {
  const ev = {
    uid: "baraat@x",
    title: "Baraat: A & B",
    start: new Date("2027-01-08T14:00:00Z"),
    end: new Date("2027-01-08T18:00:00Z"),
    location: "Ajwa Farmhouse, Lahore",
    description: "Line one\nMap: https://maps.app.goo.gl/abc",
  };
  it("writes UTC times, escapes text and folds long lines", () => {
    const ics = buildIcs(ev, new Date("2026-12-01T00:00:00Z"));
    expect(ics).toContain("DTSTART:20270108T140000Z");
    expect(ics).toContain("DTEND:20270108T180000Z");
    expect(ics).toContain("LOCATION:Ajwa Farmhouse\\, Lahore");
    expect(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
  it("builds a Google Calendar link", () => {
    const url = new URL(googleCalendarUrl(ev));
    expect(url.searchParams.get("dates")).toBe("20270108T140000Z/20270108T180000Z");
    expect(url.searchParams.get("ctz")).toBe("Asia/Karachi");
  });
});

describe("guest names from the link", () => {
  it("trims, collapses and strips control / bidi-override characters", () => {
    expect(sanitizeName("  Khan   Family ")).toBe("Khan Family");
    expect(sanitizeName("Khan‮ Family")).toBe("Khan Family");
    expect(sanitizeName(["A", "B"])).toBe("A");
    expect(sanitizeName("   ")).toBeNull();
    expect(sanitizeName(undefined)).toBeNull();
  });
  it("keeps Urdu intact (including the zero-width non-joiner)", () => {
    expect(sanitizeName("خان‌فیملی")).toBe("خان‌فیملی");
  });
  it("limits length without splitting characters", () => {
    expect(Array.from(sanitizeName("ب".repeat(200))!).length).toBe(60);
  });
});

describe("links and WhatsApp messages", () => {
  it("encodes names, side and language", () => {
    const link = buildInviteLink({ siteUrl: "https://x.com/", code: "abc123", name: "Khan Family", side: "bride", lang: "ur", defaultLang: "en" });
    expect(link).toBe("https://x.com/i/abc123?to=Khan+Family&from=bride&lang=ur");
    const ur = buildInviteLink({ siteUrl: "https://x.com", code: "abc123", name: "خان فیملی", side: "groom" });
    expect(new URL(ur).searchParams.get("to")).toBe("خان فیملی");
    expect(buildInviteLink({ siteUrl: "https://x.com", code: "abc123", name: "", side: "groom" })).toBe("https://x.com/i/abc123");
  });
  it("puts the name in the message, or drops it cleanly", () => {
    const templates = { en: "Assalam-o-Alaikum {name}! Open:", ur: "السلام علیکم {name}!" };
    expect(buildShareMessage({ templates, name: "Khan Family", link: "L", languages: "en" })).toBe("Assalam-o-Alaikum Khan Family! Open:\n\nL");
    expect(buildShareMessage({ templates, name: "", link: "L", languages: "en" })).toBe("Assalam-o-Alaikum! Open:\n\nL");
    expect(buildShareMessage({ templates, name: "X", link: "L", languages: "both" }).split("\n\n")).toHaveLength(3);
  });
  it("URL-encodes the WhatsApp share text", () => {
    const url = whatsappShareUrl("Salam & welcome\nhttps://x.com/i/a?to=A+B");
    expect(decodeURIComponent(url.split("text=")[1])).toBe("Salam & welcome\nhttps://x.com/i/a?to=A+B");
  });
  it("normalises contact numbers", () => {
    expect(whatsappChatUrl("+92 300 1234567")).toBe("https://wa.me/923001234567");
    expect(whatsappChatUrl("0092 300 1234567")).toBe("https://wa.me/923001234567");
    expect(whatsappChatUrl("123")).toBeNull();
  });
});

describe("invite levels", () => {
  it("shows each level only its own events", () => {
    expect(getInvite(codeFor(["nikkah", "baraat", "walima"]), {})!.events.map((e) => e.id)).toEqual(["nikkah", "baraat", "walima"]);
    expect(getInvite(codeFor(["baraat", "walima"]), {})!.events.map((e) => e.id)).toEqual(["baraat", "walima"]);
    expect(getInvite(codeFor(["walima"]), {})!.events.map((e) => e.id)).toEqual(["walima"]);
  });
  it("rejects unknown and guessable codes", () => {
    for (const bad of ["nikkah", "walima", "a", "", "__proto__", "constructor", "toString"]) expect(getInvite(bad, {})).toBeNull();
  });
  it("never serves a calendar file for an event outside the level", () => {
    expect(getCalendarEvent(codeFor(["walima"]), "nikkah")).toBeNull();
    expect(getCalendarEvent(codeFor(["walima"]), "baraat")).toBeNull();
  });
  it("falls back to the groom side when the bride side is disabled", () => {
    expect(parseSide("bride")).toBe(content.hosts.bride.enabled ? "bride" : "groom");
    expect(parseSide("anything")).toBe("groom");
  });
  it("dates each guest's invitation with only their own events", () => {
    expect(getInvite(codeFor(["nikkah", "baraat", "walima"]), {})!.dates.en).toBe("3, 8 & 9 January 2027");
    expect(getInvite(codeFor(["walima"]), {})!.dates.en).toBe("9 January 2027");
  });
  it("hides map and calendar while values are TBD", () => {
    const nikkah = getInvite(codeFor(["nikkah", "baraat", "walima"]), {})!.events[0];
    if (content.events.nikkah.mapUrl === "TBD") expect(nikkah.mapUrl).toBeNull();
    if (content.events.nikkah.time === "TBD") expect(nikkah.calendar).toBeNull();
  });
});

describe("content.js", () => {
  it("has no errors", () => {
    expect(validateContent(content).errors).toEqual([]);
  });
  it("flags music that is missing from public/", () => {
    const { errors } = validateContent(content, { fileExists: (p: string) => !p.includes("/music/") });
    expect(errors.some((e: string) => e.includes("site.music.src"))).toBe(true);
    expect(validateContent(content, { fileExists: () => true }).errors).toEqual([]);
  });
  it("catches common mistakes", () => {
    const broken = structuredClone({ ...content }) as Record<string, any>;
    broken.events.baraat.time = "7pm";
    broken.events.walima.date = "2027-02-30";
    broken.levels.walima = { label: "x", events: ["walima"] };
    const { errors } = validateContent(broken);
    expect(errors.some((e: string) => e.includes("baraat.time"))).toBe(true);
    expect(errors.some((e: string) => e.includes("walima.date"))).toBe(true);
    expect(errors.some((e: string) => e.includes("guessable"))).toBe(true);
  });
});
