/**
 * ============================================================================
 *  content.js: THE ONLY FILE YOU EDIT
 * ============================================================================
 *  Every name, date, time, venue, wording, contact number, link and label on
 *  the site comes from this file. You never need to touch any other file.
 *
 *  HOW TO EDIT
 *  - "TBD" means "not decided yet". The site then shows "Time to be confirmed"
 *    / "Venue to be confirmed" and hides the Map and Add-to-calendar buttons.
 *    Replace "TBD" with the real value and they appear automatically.
 *  - Dates are "YYYY-MM-DD". Times are 24-hour "HH:MM" in Pakistan time
 *    (PKT, Asia/Karachi), e.g. "19:30" for 7:30 pm. Guests abroad still get
 *    the right time in their calendars.
 *  - Text can be a plain string (same in both languages) or { en: "...", ur: "..." }.
 *  - Placeholders in [square brackets] must be replaced before launch.
 *  - Every line marked  ⚠ UR-REVIEW  is Urdu that a native speaker must check
 *    before launch (search this file for "UR-REVIEW"). Nothing Urdu here has
 *    been reviewed yet.
 *  - After any edit run:  npm run check
 *    It explains in plain English if something is wrong or still a placeholder.
 * ============================================================================
 */

/* ---------------------------------------------------------------------------
 * 1. SITE
 * ------------------------------------------------------------------------- */
export const site = {
  // The final web address, without a trailing slash, e.g. "https://ahmedwedding.com"
  // or "https://ahmed-wedding.vercel.app". Used in generated links and previews.
  // While "TBD", the address of whatever deployment you are on is used instead.
  url: "https://wedding-invitation-lemon-kappa-30.vercel.app",

  // Language the invitation opens in when the link has no &lang=… ("en" or "ur").
  defaultLanguage: "en",

  // All times on the site are Pakistan time. Pakistan has no daylight saving,
  // so the offset is always +05:00. Do not change these two lines.
  timeZone: "Asia/Karachi",
  utcOffset: "+05:00",

  city: { en: "Lahore", ur: "لاہور" }, // ⚠ UR-REVIEW
  dateLine: { en: "Lahore · January 2027", ur: "لاہور · جنوری 2027" }, // ⚠ UR-REVIEW

  // Background music. Starts ONLY when a guest taps Play. Set to null to remove
  // the music button entirely.
  // Current track: "Indian Classical Raga" by Alex Morgan (supplied by the family).
  // Use only music you are licensed to use. NO commercial film or pop songs.
  music: {
    src: "/music/raga.mp3",
    // true: the music tries to start as soon as the invitation loads; where the browser
    // blocks sound until the guest touches the screen (most phones), it starts at their first
    // tap anywhere ("Tap to open", Skip, the language switch…). false: only the Play button.
    autoplay: true,
    credit: "", // e.g. "Music: 'Track name' by Artist (licence)". Leave "" if no credit is needed.
  },
};

/* ---------------------------------------------------------------------------
 * 1b. ARTWORK (files in public/art). Swap any picture by replacing the file
 *     or pointing to a new one here.
 * ------------------------------------------------------------------------- */
export const art = {
  openingBackdrop: "/art/opening.webp", // painted corridor behind the doors
  doors: "/art/doors.webp", // painted panel split into the two door leaves
  curtain: "/art/curtain.webp", // damask drape on each side of the opening screen
  heroBackground: "/art/hero-damask.webp", // maroon damask behind the names
  archFrame: "/art/arch-frame.webp", // carved arch around the moon and monogram (left half, mirrored)
  moon: "/art/moon.webp",
  bougainvillea: "/art/bougainvillea.webp", // flowers hanging into the corners
  goldLeaf: "/art/gold-leaf.webp", // texture for gold-foil lettering
  star: "/art/gota-medallion-green.webp", // second gota medallion, turns as you scroll (keep it round & centred)
  gajra: "/art/gajra.webp", // jasmine & rose garland
  medallion: "/art/gota-medallion.webp", // gota medallion used as a divider
  ribbon: "/art/ribbon-floral.webp", // painted border strip under the couple's names (repeats sideways)
  paperBorder: "/art/ribbon-floral-v.webp", // painted strip down both sides of the invitation wording
  peacock: "/art/peacock.webp", // peacock in a jharoka, beside the contacts
  cardDoors: "/art/door-walima.webp", // default card doors (an event can choose its own with `door`)
  eventsBackground: "/art/carpet.webp", // carpet behind the event cards
  footerBackground: "/art/tiles.webp", // painted tile arches behind the closing dua
  diyas: "/art/diyas.webp", // lit diyas in the footer
};

/* ---------------------------------------------------------------------------
 * 2. THE COUPLE
 * ------------------------------------------------------------------------- */
export const couple = {
  groom: { en: "[Groom Name]", ur: "[دولہا کا نام]" }, // ⚠ UR-REVIEW
  bride: { en: "[Bride Name]", ur: "[دلہن کا نام]" }, // ⚠ UR-REVIEW
  // Initials shown in the monogram (one or two Latin letters each).
  monogram: { groom: "G", bride: "B" },
};

// Shown at the top of the invitation in Arabic script.
export const bismillah = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ"; // ⚠ UR-REVIEW (Arabic)

/* ---------------------------------------------------------------------------
 * 3. EVENTS
 *  - time / endTime: "HH:MM" (24-hour, PKT) or "TBD". endTime is optional;
 *    calendars assume 4 hours if it is "TBD".
 *  - extraTimes: optional extra lines such as "Baraat arrival" or "Dinner".
 *    A line whose time is "TBD" is simply not shown.
 *  - dressCode: optional. "TBD" or "" hides it.
 *  - image: the painting revealed when the card's doors open (a file in public/art), or null.
 *  - border: painted strip running down both sides of the card (a file in public/art).
 *  - colour: each event's own palette on the old-paper card:
 *      accent – the event name and buttons (must stay dark enough to read on ivory)
 *      paper  – the card's paper colour
 *      tint   – soft wash just under the painting
 *      wash   – soft wash at the bottom of the card
 *      glow   – the gentle glow around the buttons
 *  - lights: true adds faint twinkling fairy lights behind the event name.
 * ------------------------------------------------------------------------- */
export const events = {
  nikkah: {
    name: { en: "Nikkah", ur: "نکاح" }, // ⚠ UR-REVIEW
    date: "2027-01-03",
    time: "TBD",
    endTime: "TBD",
    venue: "TBD", // e.g. { en: "Venue name", ur: "مقام کا نام" }
    mapUrl: "TBD", // Google Maps share link, e.g. https://maps.app.goo.gl/…
    extraTimes: [],
    dressCode: "TBD",
    dressColours: [],
    image: "/art/nikkah.webp",
    door: "/art/door-nikkah.webp", // white marble with pietra-dura inlay; opens to reveal the picture
    sticker: "/art/sticker-jasmine.webp", // little cut-out that floats on the card corner (or null)
    border: "/art/ribbon-floral-v.webp",
    // cosy & close family: ivory, mint, tea pink, sea green
    colour: { accent: "#2F6B5A", paper: "#F6EEDB", tint: "#C4E2D2", wash: "#F0C8C4", glow: "#6EC4A8" },
    lights: false,
  },

  baraat: {
    name: { en: "Baraat", ur: "بارات" }, // ⚠ UR-REVIEW
    date: "2027-01-08",
    time: "TBD",
    endTime: "TBD",
    venue: { en: "Ajwa Farmhouse", ur: "اجوا فارم ہاؤس" }, // ⚠ UR-REVIEW
    mapUrl: "https://maps.app.goo.gl/ibVZSRdaj3mV3Gfh9?g_st=ac",
    extraTimes: [
      { label: { en: "Baraat arrival", ur: "بارات کی آمد" }, time: "TBD" }, // ⚠ UR-REVIEW
      { label: { en: "Dinner", ur: "طعام" }, time: "TBD" }, // ⚠ UR-REVIEW
    ],
    dressCode: "TBD", // e.g. { en: "Formal · shades of red welcome", ur: "…" }
    dressColours: [],
    image: "/art/baraat.webp",
    door: "/art/door-baraat.webp", // carved red Lahori sandstone
    sticker: "/art/sticker-dholak.webp",
    border: "/art/ribbon-paisley-v.webp",
    // the main celebration, laal-o-sona: cream, henna rose, maroon, antique gold
    colour: { accent: "#7A1F2B", paper: "#F3E2C4", tint: "#E0B193", wash: "#D9A28A", glow: "#EC8468" },
    lights: false,
  },

  walima: {
    name: { en: "Walima", ur: "ولیمہ" }, // ⚠ UR-REVIEW
    date: "2027-01-09",
    time: "TBD",
    endTime: "TBD",
    venue: { en: "Grand Pavilion (Garrison Halls)", ur: "گرینڈ پویلین (گیریژن ہالز)" }, // ⚠ UR-REVIEW
    mapUrl: "https://maps.app.goo.gl/qM2SpjReW3NfuJxJ7?g_st=ac",
    extraTimes: [
      { label: { en: "Dinner", ur: "طعام" }, time: "TBD" }, // ⚠ UR-REVIEW
    ],
    dressCode: "TBD", // e.g. { en: "Pastels", ur: "ہلکے رنگ" }
    // Optional colour swatches shown under the dress code, e.g.
    // [{ name: { en: "Sage green", ur: "ہلکا سبز" }, hex: "#9CAF88" },
    //  { name: { en: "Dusty rose", ur: "گلابی" }, hex: "#D8A7A7" }]
    dressColours: [],
    image: "/art/walima.webp",
    door: "/art/door-walima.webp", // gold embossed glass
    sticker: "/art/sticker-mithai.webp",
    border: "/art/ribbon-arch-v-gold.webp",
    // the formal dinner, candle-light champagne: ivory, amber glow, champagne, bronze gold
    colour: { accent: "#85642A", paper: "#FCF5E6", tint: "#FAD38E", wash: "#F5DEB1", glow: "#F6C876" },
    lights: true,
  },
};

/* ---------------------------------------------------------------------------
 * 3b. GENTLE REQUESTS (optional)
 *  Short notes shown after the events, e.g. a camera-free request out of respect
 *  for pardah, or a note about children. Leave the list empty to show nothing.
 *  Example:
 *  { title: { en: "A gentle request", ur: "ایک گزارش" },
 *    body:  { en: "Out of respect for pardah, we kindly request a camera-free celebration.",
 *             ur: "پردے کے احترام میں تقریب کے دوران تصاویر نہ لینے کی گزارش ہے۔" } }
 * ------------------------------------------------------------------------- */
export const notes = [];

/* ---------------------------------------------------------------------------
 * 4. INVITE LEVELS
 *  Each level has a random, non-guessable code that becomes the link:
 *  https://your-site/i/<code>. Need fresh codes? Run:  npm run new-code
 *  Changing a code breaks every link already sent with the old code.
 * ------------------------------------------------------------------------- */
export const levels = {
  wq44ak: { label: "A · Closest family & friends", events: ["nikkah", "baraat", "walima"] },
  eygjpm: { label: "B · Wider circle", events: ["baraat", "walima"] },
  uhw43j: { label: "C · Everyone else", events: ["walima"] },
};

/* ---------------------------------------------------------------------------
 * 5. HOST SIDES (who is inviting)
 *  Chosen by &from=bride in the link. Groom is the default.
 *  Set bride.enabled to false to send everyone to the groom-side wording.
 *  Wording tokens: {groom} and {bride} become the couple's names.
 *  contacts[].whatsapp: international number, digits only, e.g. "923001234567".
 *  A contact whose number is "TBD" is not shown. Guests get a WhatsApp button
 *  and a Call button for the same number.
 *  shareMessage: used on the "Send invites" page. {name} becomes the family
 *  name; the personal link is added at the end automatically.
 * ------------------------------------------------------------------------- */
export const hosts = {
  groom: {
    enabled: true,
    wording: {
      en: [
        "With the blessings of Allah Almighty,",
        "[Groom's father's name] & [Groom's mother's name] request the honour of your presence at the wedding celebrations of their son",
        "{groom}",
        "with {bride}, daughter of [Bride's father's name] & [Bride's mother's name].",
      ],
      ur: [
        "اللہ تعالیٰ کے فضل و کرم سے", // ⚠ UR-REVIEW
        "[دولہا کے والد کا نام] اور [دولہا کی والدہ کا نام] اپنے صاحبزادے", // ⚠ UR-REVIEW
        "{groom}",
        "کی شادی خانہ آبادی ہمراہ {bride}، دختر [دلہن کے والد کا نام]، کی تقریبات میں آپ کی شرکت کے متمنی ہیں۔", // ⚠ UR-REVIEW
      ],
    },
    signOff: { en: "With love, the [Groom's family name] family", ur: "دعاگو: [دولہا کا خاندان]" }, // ⚠ UR-REVIEW
    contacts: [
      { name: { en: "[Contact 1 name]", ur: "[رابطہ 1]" }, relation: { en: "[e.g. Groom's father]", ur: "[مثلاً دولہا کے والد]" }, whatsapp: "TBD" }, // ⚠ UR-REVIEW
      { name: { en: "[Contact 2 name]", ur: "[رابطہ 2]" }, relation: { en: "[e.g. Groom's brother]", ur: "[مثلاً دولہا کے بھائی]" }, whatsapp: "TBD" }, // ⚠ UR-REVIEW
    ],
    shareMessage: {
      en: "Assalam-o-Alaikum {name}! You're warmly invited to our son's wedding. Please open your invitation here:",
      ur: "السلام علیکم {name}! آپ کو ہمارے بیٹے کی شادی میں دل کی گہرائیوں سے مدعو کیا جاتا ہے۔ اپنا دعوت نامہ یہاں کھولیں:", // ⚠ UR-REVIEW
    },
  },

  bride: {
    enabled: false, // switch to true once the wording and contacts below are filled in
    wording: {
      en: [
        "With the blessings of Allah Almighty,",
        "[Bride's father's name] & [Bride's mother's name] request the honour of your presence at the wedding celebrations of their daughter",
        "{bride}",
        "with {groom}, son of [Groom's father's name] & [Groom's mother's name].",
      ],
      ur: [
        "اللہ تعالیٰ کے فضل و کرم سے", // ⚠ UR-REVIEW
        "[دلہن کے والد کا نام] اور [دلہن کی والدہ کا نام] اپنی صاحبزادی", // ⚠ UR-REVIEW
        "{bride}",
        "کی شادی خانہ آبادی ہمراہ {groom}، فرزند [دولہا کے والد کا نام]، کی تقریبات میں آپ کی شرکت کے متمنی ہیں۔", // ⚠ UR-REVIEW
      ],
    },
    signOff: { en: "With love, the [Bride's family name] family", ur: "دعاگو: [دلہن کا خاندان]" }, // ⚠ UR-REVIEW
    contacts: [
      { name: { en: "[Contact name]", ur: "[رابطہ]" }, relation: { en: "[e.g. Bride's father]", ur: "[مثلاً دلہن کے والد]" }, whatsapp: "TBD" }, // ⚠ UR-REVIEW
    ],
    shareMessage: {
      en: "Assalam-o-Alaikum {name}! You're warmly invited to our daughter's wedding. Please open your invitation here:",
      ur: "السلام علیکم {name}! آپ کو ہماری بیٹی کی شادی میں دل کی گہرائیوں سے مدعو کیا جاتا ہے۔ اپنا دعوت نامہ یہاں کھولیں:", // ⚠ UR-REVIEW
    },
  },
};

/* ---------------------------------------------------------------------------
 * 6. FOOTER
 * ------------------------------------------------------------------------- */
export const footer = {
  dua: {
    en: "May Allah bless this union with love, mercy and barakah.",
    ur: "اللہ تعالیٰ اس رشتے کو محبت، رحمت اور برکت سے نوازے۔ آمین", // ⚠ UR-REVIEW
  },
  thanks: {
    en: "Your presence and prayers mean the world to us.",
    ur: "آپ کی تشریف آوری اور دعائیں ہمارے لیے باعثِ مسرت ہیں۔", // ⚠ UR-REVIEW
  },
};

/* ---------------------------------------------------------------------------
 * 7. LABELS (every word of on-screen text, both languages)
 *  {name} = guest family name, {event} = event name.
 * ------------------------------------------------------------------------- */
export const ui = {
  greeting: { en: "Dear {name}", ur: "محترم {name}" }, // ⚠ UR-REVIEW
  greetingFallback: { en: "Dear Family & Friends", ur: "معزز مہمانانِ گرامی" }, // ⚠ UR-REVIEW
  tapToOpen: { en: "Tap to open", ur: "کھولنے کے لیے چھوئیں" }, // ⚠ UR-REVIEW
  openInvitation: { en: "Open invitation", ur: "دعوت نامہ کھولیں" }, // ⚠ UR-REVIEW
  skip: { en: "Skip", ur: "آگے بڑھیں" }, // ⚠ UR-REVIEW
  and: { en: "&", ur: "اور" }, // ⚠ UR-REVIEW  (between the couple's names)
  youAreInvited: { en: "You are cordially invited", ur: "آپ کو دلی طور پر مدعو کیا جاتا ہے" }, // ⚠ UR-REVIEW
  celebrations: { en: "Celebrations", ur: "تقریبات" }, // ⚠ UR-REVIEW
  time: { en: "Time", ur: "وقت" }, // ⚠ UR-REVIEW
  venue: { en: "Venue", ur: "مقام" }, // ⚠ UR-REVIEW
  dressCode: { en: "Dress code", ur: "لباس" }, // ⚠ UR-REVIEW
  pakistanTime: { en: "Pakistan time", ur: "پاکستانی وقت" }, // ⚠ UR-REVIEW
  timeTbc: { en: "Time to be confirmed", ur: "وقت کا اعلان جلد کیا جائے گا" }, // ⚠ UR-REVIEW
  venueTbc: { en: "Venue to be confirmed", ur: "مقام کا اعلان جلد کیا جائے گا" }, // ⚠ UR-REVIEW
  openMap: { en: "Open in Google Maps", ur: "گوگل میپس پر دیکھیں" }, // ⚠ UR-REVIEW
  addToCalendar: { en: "Add to calendar", ur: "کیلنڈر میں شامل کریں" }, // ⚠ UR-REVIEW
  googleCalendar: { en: "Google Calendar", ur: "گوگل کیلنڈر" }, // ⚠ UR-REVIEW
  otherCalendar: { en: "iPhone / Outlook (.ics)", ur: "آئی فون / آؤٹ لک (.ics)" }, // ⚠ UR-REVIEW
  calendarLater: {
    en: "Calendar option will appear once the time is confirmed.",
    ur: "وقت طے ہونے پر کیلنڈر کا آپشن یہاں آ جائے گا۔", // ⚠ UR-REVIEW
  },
  contactsTitle: { en: "For any questions", ur: "کسی بھی معلومات کے لیے" }, // ⚠ UR-REVIEW
  whatsapp: { en: "Message on WhatsApp", ur: "واٹس ایپ پر پیغام بھیجیں" }, // ⚠ UR-REVIEW
  call: { en: "Call", ur: "کال کریں" }, // ⚠ UR-REVIEW
  playMusic: { en: "Play music", ur: "موسیقی چلائیں" }, // ⚠ UR-REVIEW
  pauseMusic: { en: "Pause music", ur: "موسیقی روکیں" }, // ⚠ UR-REVIEW
  language: { en: "Language", ur: "زبان" }, // ⚠ UR-REVIEW
  previewTitle: { en: "{greeting} · You're invited", ur: "{greeting} · دعوت نامہ" }, // ⚠ UR-REVIEW  (WhatsApp preview title)
  previewDescription: { en: "Wedding of {groom} & {bride} · {dateLine}", ur: "{groom} اور {bride} کی شادی · {dateLine}" }, // ⚠ UR-REVIEW
  // Shown for the site's home page and for any wrong / mistyped link. Reveals no event details.
  genericTitle: { en: "Wedding invitation", ur: "دعوت نامہ" }, // ⚠ UR-REVIEW
  genericBody: {
    en: "Please open the personal invitation link you received on WhatsApp. If it doesn't work, kindly ask the person who sent it.",
    ur: "براہِ کرم واٹس ایپ پر موصول ہونے والا اپنا ذاتی دعوتی لنک کھولیں۔ اگر وہ کام نہ کرے تو بھیجنے والے سے رابطہ کریں۔", // ⚠ UR-REVIEW
  },
};

// Day / month names and Urdu time-of-day words used to write dates and times.
export const calendarWords = {
  days: {
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    ur: ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"], // ⚠ UR-REVIEW
  },
  months: {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    ur: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"], // ⚠ UR-REVIEW
  },
  // Urdu time: "<period> 7:30 بجے". `from` is the hour (0–23) each period starts.
  urduPeriods: [
    { from: 0, word: "رات" }, // ⚠ UR-REVIEW night
    { from: 5, word: "صبح" }, // ⚠ UR-REVIEW morning
    { from: 12, word: "دوپہر" }, // ⚠ UR-REVIEW afternoon
    { from: 16, word: "شام" }, // ⚠ UR-REVIEW evening
    { from: 19, word: "رات" }, // ⚠ UR-REVIEW night
  ],
  urduOClock: "بجے", // ⚠ UR-REVIEW
  enAm: "am",
  enPm: "pm",
};
