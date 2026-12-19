# Wedding invitation website

**Stack: Next.js (App Router).** It gives the password check, `.ics` calendar files and per-guest WhatsApp previews their own small server routes on Vercel's free plan, with no separate backend or database.

A bilingual (English / اردو) invitation for sharing on WhatsApp, designed as one calm scroll in a modern emerald-and-ivory look: a cover that is the complete invitation (the guest's name, the couple, their parents and the dates), one card per celebration, and a closing dua. Each guest sees only the events their link allows. There is no RSVP and no database.

---

## Live site & accounts

| What | Where |
|---|---|
| Live invitation site | https://wedding-invitation-lemon-kappa-30.vercel.app |
| Send invites page | https://wedding-invitation-lemon-kappa-30.vercel.app/send |
| Code (private) | https://github.com/hamzahussain5500/wedding-invitation |
| Hosting | Vercel project `wedding-invitation` (account hamzahussain5500) |

Every push to the `main` branch on GitHub redeploys the live site automatically (about one minute).
The sender password is the `SENDER_PASSWORD` environment variable in Vercel → Project → Settings → Environment Variables.

## 1. The one file you edit: `content.js`

Every name, date, time, venue, wording, contact number, link and on-screen label lives in [`content.js`](content.js). Nothing else needs touching for a content change.

| To change… | Edit in `content.js` |
|---|---|
| Couple names, "son of / daughter of" parents | `couple` |
| Event time, venue, map link, dress code | `events.nikkah / baraat / walima` |
| Extra timings such as "Sehra Bandi · 4:00 pm" | `events.*.extraTimes` |
| Dress-code colour swatches | `events.*.dressColours` |
| Invitation sentence on the cover | `ui.inviteBefore` / `ui.inviteAfter` |
| Sign-off at the end (groom side / bride side) | `hosts.groom.signOff` / `hosts.bride.signOff` |
| Contact numbers (WhatsApp + Call) | `hosts.*.contacts` |
| WhatsApp message family members send | `hosts.*.shareMessage` |
| Turn the bride side off | `hosts.bride.enabled = false` |
| "Gentle request" notes (e.g. camera-free) | `notes` |
| Footer dua / thanks | `footer` |
| Every button and label, both languages | `ui`, `calendarWords` |
| Website address, music file | `site` |

Rules (also written at the top of the file):

- **`"TBD"`** means not decided yet. Guests see "Time to be confirmed" / "Venue to be confirmed", and the Map and Add-to-calendar buttons stay hidden until a real value replaces `"TBD"`.
- **Times** are 24-hour `"HH:MM"` in Pakistan time, e.g. `"19:30"`. **Dates** are `"YYYY-MM-DD"`.
- **Phone numbers** are international, digits only: `"923001234567"`.
- After every edit run **`npm run check`**. It explains any mistake in plain English and lists every remaining placeholder. A build with an error stops, so a typo can never go live.

> ⚠ **Urdu review:** every Urdu line in `content.js` is marked `⚠ UR-REVIEW`. None of it has been checked by a native speaker yet. Before launch, a native Urdu speaker in the family should read every marked line (search the file for `UR-REVIEW`).

---

## 2. Install and run locally

You need [Node.js 20.9+](https://nodejs.org/) (LTS).

```bash
npm install
cp .env.example .env.local      # then change SENDER_PASSWORD in .env.local
npm run dev                     # http://localhost:3000
```

Useful commands:

| Command | What it does |
|---|---|
| `npm run check` | Validate `content.js` (including that the music file exists), list placeholders |
| `npm run smoke -- <address>` | Automatic check of a running or deployed site: levels, wrong links, calendar files, preview image, noindex. Example: `npm run smoke -- https://ahmed-wedding.vercel.app` |
| `npm test` | Unit tests (times, calendars, links, levels, name safety) |
| `npm run build` | Production build + leak check (see §8) |
| `npm run new-code` | Print fresh random invite codes |

Try these after `npm run dev` (codes are the ones currently in `content.js`):

- Level A: `http://localhost:3000/i/wq44ak?to=Khan+Family`
- Level B in Urdu: `http://localhost:3000/i/eygjpm?to=Khan+Family&lang=ur`
- Level C: `http://localhost:3000/i/uhw43j`
- Wrong link: `http://localhost:3000/i/walima` shows a generic page with no event details
- Sender page: `http://localhost:3000/send`

---

## 3. Links: one per family

```
https://<your-site>/i/<level code>?to=<Family+Name>[&from=bride][&lang=ur]
```

| Part | Meaning |
|---|---|
| `/i/wq44ak` | **Level A**: Nikkah + Baraat + Walima |
| `/i/eygjpm` | **Level B**: Baraat + Walima |
| `/i/uhw43j` | **Level C**: Walima only |
| `?to=Khan+Family` | Opens with "Dear Khan Family". English or Urdu (`?to=جناب+بلال+صاحب`). Leave it out for a general greeting. |
| `&from=bride` | Bride-side sign-off and contacts (while `hosts.bride.enabled` is `true`; otherwise groom side). The invitation itself names both families either way. |
| `&lang=ur` | Opens in Urdu. Guests can switch language at any time. |

The codes are random so nobody can guess another level's link. Changing a code in `content.js` breaks every link already sent with it. Forwarded links work for whoever opens them, which is acceptable for this site.

### The easy way: the "Send invites" page

Family members open **`https://<your-site>/send`**, enter the shared password, then:

1. choose **Groom's side / Bride's side**,
2. choose the **invitation level** (A / B / C),
3. type the **family name** (English or Urdu; honorifics such as جناب … صاحب are fine),
4. choose the language the invitation opens in,
5. tap **Send on WhatsApp**. WhatsApp opens with the message and personal link ready, and they pick the contact. **Copy link** and **Copy message** also work.

The message can be edited in the box before sending. Its default wording comes from `hosts.*.shareMessage` in `content.js`.

**Many families at once:** switch to **Many families**, paste the names (one per line, up to 150; duplicates are merged), and each family gets its own row with **WhatsApp** and **Copy** buttons. Rows tapped on WhatsApp are ticked ✓ and counted ("12 of 40 sent"), and the phone remembers them so a sender can stop and resume later. **Copy all links as a list** gives "Name: link" lines for a spreadsheet or a family group.

---

## 4. Deploy to Vercel (free Hobby plan)

1. Put the project on GitHub (a **private** repo):
   ```bash
   git init && git add . && git commit -m "Wedding invitation"
   gh repo create wedding-invitation --private --source=. --push
   ```
2. At [vercel.com/new](https://vercel.com/new), import the repo. The defaults are correct (Framework: Next.js, Build: `npm run build`).
3. **Set the sender password** before the first deploy, or redeploy after setting it: Project → **Settings → Environment Variables** → add `SENDER_PASSWORD` (at least 6 characters, something long) for Production and Preview. Share it with family privately. To change it later, update the variable and redeploy; everyone is logged out.
4. Deploy. Every `git push` redeploys automatically, so a content change is: edit `content.js` → `npm run check` → commit → push.

`vercel.json` runs the server code in Mumbai (`bom1`), the closest Vercel region to Lahore. Static files are served from Vercel's global CDN.

---

## 5. Domain (in the family's own account)

**Option A: a custom domain (about USD 10–15 a year).**

1. Create the Vercel account under a **family email**, not a developer's personal one, so the family keeps control.
2. Check names such as `ahmedwedding.com` or `bilalweds.com` under Project → **Settings → Domains**. You can buy one there directly, or buy it at any registrar in the family's name (Cloudflare Registrar sells at cost; Namecheap is another option) and add it in Vercel. Vercel shows the exact DNS records to create, and HTTPS is automatic.
3. Put the final address in `content.js` → `site.url` (e.g. `"https://ahmedwedding.com"`), then commit and push.

**Option B: free.** If no good `.com` is available, use Vercel's free address. Rename the project (Settings → General → Project Name) to something like `ahmed-wedding`, which gives `https://ahmed-wedding.vercel.app`. Put that in `site.url`.

Set `site.url` **before** sending invitations: links, previews and calendar entries use it.

---

## 6. WhatsApp preview

Every link shows a card with the title "Dear Khan Family · You are cordially invited", the description "The wedding of … & … · 3, 8 & 9 January 2027 · Lahore" (each guest's own dates), and a 1200×630 image in the invitation's own look: deep emerald inside one fine champagne frame, the large faint eight-point star, "THE WEDDING OF", the couple's names stacked in Bodoni Moda, the star hairline and "JANUARY 2027 · LAHORE". Every guest shares the same image, so it shows no event details. Everything important sits in the centre, so it still reads if WhatsApp crops it to a square. The image is **generated automatically at build time** from `content.js` (`src/app/og-image.png/route.tsx`). It is about 120 KB, well under WhatsApp's practical ~300 KB limit.

- **WhatsApp caches previews per URL.** After changing names or the image, test with a URL you haven't shared before (e.g. add `&t=2`), or use the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) → "Scrape Again".
- `robots.txt` blocks search engines but allows WhatsApp, Facebook, X and Telegram preview fetchers, so previews keep working while the site stays out of search.

---

## 7. Music

Music **autoplays**: it tries to start as soon as the invitation loads. Phones (and most browsers) block sound until the visitor touches the page, so it then starts at their **first tap anywhere**, usually "View the celebrations" on the cover. A small round music button sits in the bottom corner (a note when paused, moving bars when playing), and once paused the music stays paused. The track is only downloaded when it actually plays. Set `site.music.autoplay` to `false` in `content.js` to start music only from the Play button.

`public/music/placeholder.mp3` is an original tone generated with ffmpeg, a placeholder only. To use real music:

- Use **only music you are licensed to use**: a track with a licence you have read (e.g. [Pixabay Music](https://pixabay.com/music/), [Free Music Archive](https://freemusicarchive.org/), or a commissioned piece). **No commercial film or pop songs.**
- Keep it small: mono MP3 at 64–96 kbps, 1–2 minutes, looped (under about 1 MB).
- Put it in `public/music/` and set `site.music.src` (and `site.music.credit` if the licence asks for attribution). Set `site.music` to `null` to remove the button.

---

## 8. Privacy and safety

- **No search engines:** `noindex` in a meta tag, in an `X-Robots-Tag` header on every response, and in `robots.txt`.
- **Addresses are per level.** A venue (including a home address such as the Nikkah's) is only sent to guests whose link includes that event. Wrong or mistyped links show nothing.
- **Levels are protected.** Only server code reads `content.js`. Each page receives only its own events, the wrong-level `.ics` download is refused, and after each build `scripts/check-leaks.mjs` scans the public JavaScript and **fails the build** if any invite code or the password appears in it.
- **Names from links are safe:** they are shown as plain text (no HTML injection), with invisible direction-override characters removed and length capped at 60 characters. Urdu and other scripts are kept intact.
- **No referrer:** guests' personal links (with their names) are not passed to Google Maps or WhatsApp.
- **Sender password** lives only in the `SENDER_PASSWORD` environment variable. The page receives only an HttpOnly cookie after a correct entry.

---

## 9. Design, animation and performance

**Look ("Emerald & Ivory").** A modern digital invitation: deep emerald for the cover and the closing, clean ivory for the celebrations, and type doing the work. There are no pictures. Champagne and gold appear only on the emerald; on ivory the accents are emerald. One recurring device, a hairline **eight-point star**, appears in the dividers, the favicon and the preview image, and on round "seam" badges where the sections meet. It also appears once, large and faint, behind the couple's names, where it draws itself in as the cover opens. The one floral touch is **jasmine (motia)**, the flower of the gajra, drawn as fine line art (not pictures): sprigs growing in the corners of the cover and the closing, and small garlands along each card's top edge beside its number. A faint star texture sits on the ivory, and the preview image carries the same jasmine sprigs. Fonts (all open-licence and self-hosted, never italic, no thin weights): **Bodoni Moda 500** for names, event names, the large date numerals and the dua; **Jost 400/500** for reading text, small spaced capitals and buttons; Gulzar Nastaliq and Noto Nastaliq for Urdu; Amiri for the Bismillah.

**The scroll, top to bottom.**
1. **Cover** (fits one phone screen, including inside WhatsApp): Bismillah, "Dear {family}", the invitation sentence, the couple's names with "son of / daughter of" their parents, the guest's own dates and the city, and a "View the celebrations" button that starts the music and glides down. Guests can equally just scroll.
2. **Celebrations**: a small "18 days to go" under the title (counted to the guest's next event; it disappears afterwards), then one card per event, numbered 01, 02, 03 on a badge on its top edge, with a hairline joining each card to the one before, so they read as one programme. Each card has the event name (and its name in the other language), a date block (weekday | month, day, year | time), extra timings such as Sehra Bandi, the venue, and Map / Add-to-calendar buttons.
3. **Contacts and notes** (shown once filled in), then the **closing** on emerald: the dua, thanks, the family's sign-off, the couple and the dates.

**Animation.** Everything is calm and nothing blocks the guest: no doors, no overlays, no "skip".
- The cover fades in over about 1.5 seconds, line by line, while the faint star behind the names draws itself in and the rule under the names opens outwards. The jasmine sprigs grow in (stems first, then leaves and flowers), a soft light passes once across the names, and a few jasmine blossoms drift down the cover once, then are gone. Further down, each card's garland opens and the hairline joining it to the card before draws in as it arrives. The arrow on "View the celebrations" nudges three times, then rests. Nothing loops.
- Each section rises gently into place the first time it scrolls into view.
- With "Reduce motion" turned on, everything is simply in place. Without JavaScript, all content is still visible.

**Download sizes.** There are no pictures at all: the first screen needs only the HTML, the CSS and two small Latin fonts (about 50 KB of fonts). Urdu fonts load only when Urdu is on screen. The music (about 5 MB) downloads only when it starts playing.

Body text is 17–18px (never below 16px).
---
## 10. Project structure

```
content.js                     ← THE file to edit
public/music/raga.mp3          ← background music
images/                        ← old mood board and research (not used by the site)
scripts/
  prepare.mjs                  validates content + builds subsetted fonts (runs before dev/build)
  check-content.mjs            `npm run check`
  check-leaks.mjs              post-build: no codes/password in public JS
  new-code.mjs                 `npm run new-code`
src/app/
  i/[code]/page.tsx            a guest's invitation
  send/                        password-protected link generator
  api/calendar/[code]/[event]  .ics download
  og-image.png/route.tsx       1200×630 preview image (built at deploy)
  robots.ts, layout.tsx, page.tsx, not-found.tsx, globals.css, fonts.ts
src/components/
  Invitation.tsx               the whole scroll: cover, events, contacts, closing
  EventCard.tsx, MusicButton.tsx, LanguageToggle.tsx, GenericNotice.tsx
  Rule.tsx                     the eight-point star motif: divider, seam badges, the cover's large star
  Jasmine.tsx                  the jasmine line art: corner sprigs, card garlands, the blossom shower
  send/SendTool.tsx            sender page UI
src/lib/
  content.server.ts            the only reader of content.js (server-only)
  format.ts                    dates, times, Google Calendar + .ics (PKT → UTC)
  share.ts, name.ts, text.ts   links, WhatsApp messages, safe names
tests/core.test.ts             unit tests
```

Free and open-source parts used: Next.js and React (MIT), fonts Bodoni Moda, Jost, Gulzar, Noto Nastaliq Urdu and Amiri (SIL Open Font License, self-hosted and subsetted with `subset-font`), Vitest (MIT). There are no paid services or tracking.

---

## 11. Pre-launch test checklist

Run `npm run check` and `npm test` first, deploy, then run `npm run smoke -- https://<your-site>`. It checks levels, wrong links, calendar files and noindex automatically. Then test by hand on the **live** site:

**Levels and links**
- [ ] Level A link shows **Nikkah, Baraat and Walima**. Level B shows **Baraat and Walima** only. Level C shows **Walima** only.
- [ ] A mistyped link (e.g. `/i/walima`) shows the generic page with **no** event details.
- [ ] `?to=Khan+Family` opens with "Dear Khan Family". An Urdu name (`?to=خان+فیملی`) renders correctly. No `to` shows "Dear Family & Friends".
- [ ] `&from=bride` shows the bride-side sign-off and contacts. Without it, the groom side.

**Send-invites page**
- [ ] `/send` asks for the password. A wrong password is refused. The right one unlocks.
- [ ] For each side × level, **Send on WhatsApp** opens WhatsApp with the correct message and link. Send one to yourself and open it.
- [ ] **Copy link** / **Copy message** work, including on an older Android phone.

**WhatsApp preview**
- [ ] A freshly sent link shows the image, the title "Dear … · You are cordially invited" and the couple's names with the guest's own dates. (Use a new URL if testing again: WhatsApp caches previews.)

**Event details**
- [ ] Every **Open in Google Maps** button opens the right venue.
- [ ] TBD items show "to be confirmed", with Map / Calendar hidden.
- [ ] **Add to calendar → Google Calendar** and **→ iPhone / Outlook (.ics)** both create the event at the **right Pakistan time**.
- [ ] Repeat the calendar test on a phone set to **another time zone** (e.g. UK or Canada): the event must show at the correct local equivalent (7:00 pm PKT = 2:00 pm UK in January).

**Language, devices, accessibility**
- [ ] The English ↔ اردو toggle works everywhere. Urdu is right-to-left, with no clipped or overlapping Nastaliq letters.
- [ ] Test on an **older Android**, an **iPhone**, and **inside WhatsApp's in-app browser** (tap the link in a chat). The whole cover fits on one screen, sections rise in smoothly as you scroll, buttons are easy to tap, and nothing scrolls sideways.
- [ ] With "Reduce motion" on (iPhone: Settings → Accessibility → Motion), everything is simply in place with no movement.
- [ ] Music starts with the first tap (e.g. "View the celebrations"), and the round music button pauses and resumes it.

**Final family check**
- [ ] A native Urdu speaker has reviewed every `⚠ UR-REVIEW` line.
- [ ] Two family members independently check **every name, date, time, venue and phone number** on the live site against the family's own list.
- [ ] `npm run check` shows no remaining `[placeholders]` or unintended `TBD`s, and `site.url` is the final address.
