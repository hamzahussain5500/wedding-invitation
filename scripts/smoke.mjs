// npm run smoke -- https://your-site.vercel.app      (default: http://localhost:3000)
// Quick automatic pre-launch check of a running or deployed site:
// every level shows exactly its events, wrong links reveal nothing, calendar files
// are correct and restricted, previews are set, and the site stays out of search engines.
import { events, levels } from "../content.js";

const base = (process.argv[2] || process.env.SITE || "http://localhost:3000").replace(/\/+$/, "");
let failures = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "  ✔" : "  ✖"} ${msg}`);
  if (!cond) failures++;
};
const get = (path, opts) => fetch(base + path, { redirect: "manual", ...opts });
const isTbd = (v) => v == null || String(v).trim() === "" || String(v).trim().toUpperCase() === "TBD";
const enName = (e) => (typeof e.name === "string" ? e.name : e.name.en);

console.log(`Smoke test against ${base}\n`);

// 1. Each level shows its own events and none of the others
for (const [code, level] of Object.entries(levels)) {
  const res = await get(`/i/${code}?to=Smoke+Test+Family`);
  const html = await res.text();
  ok(res.status === 200, `/i/${code} (${level.label}) loads`);
  ok(html.includes("Smoke Test Family"), `  greets the family from the link`);
  for (const [id, e] of Object.entries(events)) {
    const shown = html.includes(`id="ev-${id}"`);
    ok(shown === level.events.includes(id), `  ${level.events.includes(id) ? "shows" : "hides"} ${enName(e)}`);
  }
  ok(/noindex/.test(res.headers.get("x-robots-tag") ?? ""), `  sends X-Robots-Tag noindex`);
  ok(html.includes('property="og:image"'), `  has a link-preview image`);
}

// 2. Wrong links reveal nothing
for (const bad of ["walima", "nikkah", "abc123", "A"]) {
  const res = await get(`/i/${bad}`);
  const html = await res.text();
  const leaked = Object.values(events).some((e) => !isTbd(e.venue) && html.includes(typeof e.venue === "string" ? e.venue : e.venue.en));
  ok(res.status === 404 && !leaked, `/i/${bad} → 404 with no venue details`);
}

// 3. Calendar files: only for the code's own events, only once a time is set
for (const [code, level] of Object.entries(levels)) {
  for (const [id, e] of Object.entries(events)) {
    const res = await get(`/api/calendar/${code}/${id}`);
    const expected = level.events.includes(id) && !isTbd(e.time);
    const body = await res.text();
    ok(
      expected ? res.status === 200 && body.includes("BEGIN:VCALENDAR") && /DTSTART:\d{8}T\d{6}Z/.test(body) : res.status === 404,
      `calendar ${id} for ${code}: ${expected ? "downloads (UTC times)" : "refused"}`,
    );
  }
}

// 4. robots.txt, preview image, sender page
const robots = await (await get("/robots.txt")).text();
ok(/User-Agent: \*\s+Disallow: \//i.test(robots), "robots.txt blocks search engines");
ok(/WhatsApp/i.test(robots), "robots.txt allows WhatsApp previews");
const og = await get("/og-image.png");
const ogSize = Number(og.headers.get("content-length") || (await og.arrayBuffer()).byteLength);
ok(og.status === 200 && /image\/png/.test(og.headers.get("content-type") ?? ""), "preview image is served as PNG");
ok(ogSize > 0 && ogSize < 300 * 1024, `preview image is under 300 KB (${Math.round(ogSize / 1024)} KB)`);
const send = await get("/send");
const sendHtml = await send.text();
ok(send.status === 200 && /Send invites/.test(sendHtml) && !/type="password"/.test(sendHtml), "/send opens straight away (no password)");

console.log(failures ? `\n✖ ${failures} check(s) failed.` : "\n✔ All smoke checks passed.");
process.exit(failures ? 1 : 0);
