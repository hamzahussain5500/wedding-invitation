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
 *  - Every line marked  ⚠ UR-REVIEW  is Urdu that a native speaker should check
 *    before launch (search this file for "UR-REVIEW").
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
  // Used where no guest is known (the link-preview picture, the home page). Each guest's own
  // invitation shows the exact dates of the events they are invited to instead.
  dateLine: { en: "January 2027 · Lahore", ur: "جنوری 2027 · لاہور" }, // ⚠ UR-REVIEW

  // Background music. Set to null to remove the music button entirely.
  // Current track: "Indian Classical Raga" by Alex Morgan (supplied by the family).
  // Use only music you are licensed to use. NO commercial film or pop songs.
  music: {
    src: "/music/raga.mp3",
    // true: the music tries to start as soon as the invitation loads; where the browser
    // blocks sound until the guest touches the screen (most phones), it starts at their first
    // tap anywhere ("View the celebrations", the language switch…). false: only the music button.
    autoplay: true,
    credit: "", // e.g. "Music: 'Track name' by Artist (licence)". Leave "" if no credit is needed.
  },
};

/* ---------------------------------------------------------------------------
 * 2. THE COUPLE AND THEIR PARENTS
 *  The first screen reads:
 *    Bilal Majeed
 *    son of Mr. & Mrs. Amjed Hussain Qureshi
 *    &
 *    Mahnoor Tahir
 *    daughter of Mr. & Mrs. M. Tahir Qureshi
 * ------------------------------------------------------------------------- */
export const couple = {
  groom: { en: "Bilal Majeed", ur: "بلال مجید" }, // ⚠ UR-REVIEW
  bride: { en: "Mahnoor Tahir", ur: "ماہ نور طاہر" }, // ⚠ UR-REVIEW
  groomParents: { en: "Mr. & Mrs. Amjed Hussain Qureshi", ur: "جناب و بیگم امجد حسین قریشی" }, // ⚠ UR-REVIEW
  brideParents: { en: "Mr. & Mrs. M. Tahir Qureshi", ur: "جناب و بیگم ایم طاہر قریشی" }, // ⚠ UR-REVIEW (if "M." is Muhammad, write محمد)
};

// Shown at the top of the invitation in Arabic script.
export const bismillah = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ"; // ⚠ UR-REVIEW (Arabic)

/* ---------------------------------------------------------------------------
 * 3. EVENTS
 *  - time / endTime: "HH:MM" (24-hour, PKT) or "TBD". endTime is optional;
 *    calendars assume 4 hours if it is "TBD".
 *  - extraTimes: optional extra lines shown under the date, such as
 *    "Sehra Bandi · 4:00 pm". A line whose time is "TBD" is simply not shown.
 *  - mapUrl: a Google Maps link. Best is the "Share" link of the exact pin
 *    (https://maps.app.goo.gl/…).
 *  - dressCode: optional. "TBD" or "" hides it.
 * ------------------------------------------------------------------------- */
export const events = {
  nikkah: {
    name: { en: "Nikkah", ur: "نکاح" }, // ⚠ UR-REVIEW
    date: "2027-01-03",
    time: "14:00",
    endTime: "TBD",
    venue: { en: "53 A, Model Town", ur: "53 اے، ماڈل ٹاؤن" }, // ⚠ UR-REVIEW
    // A search for the address. Replace with the exact pin's share link if you have one.
    mapUrl: "https://www.google.com/maps/search/?api=1&query=53%20A%2C%20Model%20Town%2C%20Lahore",
    extraTimes: [],
    dressCode: "TBD",
    dressColours: [],
  },

  baraat: {
    name: { en: "Baraat", ur: "بارات" }, // ⚠ UR-REVIEW
    date: "2027-01-08",
    time: "18:00",
    endTime: "TBD",
    venue: { en: "Ajwa Farmhouse", ur: "اجوا فارم ہاؤس" }, // ⚠ UR-REVIEW
    mapUrl: "https://maps.app.goo.gl/ibVZSRdaj3mV3Gfh9?g_st=ac",
    extraTimes: [
      { label: { en: "Sehra Bandi", ur: "سہرا بندی" }, time: "16:00" }, // ⚠ UR-REVIEW
    ],
    dressCode: "TBD", // e.g. { en: "Formal · shades of red welcome", ur: "…" }
    dressColours: [],
  },

  walima: {
    name: { en: "Walima", ur: "ولیمہ" }, // ⚠ UR-REVIEW
    date: "2027-01-09",
    time: "19:00",
    endTime: "TBD",
    venue: { en: "Grand Pavilion (Garrison Halls)", ur: "گرینڈ پویلین (گیریژن ہالز)" }, // ⚠ UR-REVIEW
    mapUrl: "https://maps.app.goo.gl/qM2SpjReW3NfuJxJ7?g_st=ac",
    extraTimes: [],
    dressCode: "TBD", // e.g. { en: "Pastels", ur: "ہلکے رنگ" }
    // Optional colour swatches shown under the dress code, e.g.
    // [{ name: { en: "Sage green", ur: "ہلکا سبز" }, hex: "#9CAF88" },
    //  { name: { en: "Dusty rose", ur: "گلابی" }, hex: "#D8A7A7" }]
    dressColours: [],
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
 * 5. HOST SIDES (who is sending the link)
 *  Chosen by &from=bride in the link. Groom is the default. The invitation wording
 *  names both families, so the sides differ only in the sign-off at the end, the
 *  contact numbers and the WhatsApp message on the "Send invites" page.
 *  contacts[].whatsapp: international number, digits only, e.g. "923001234567".
 *  A contact whose number is "TBD" is not shown. Guests get a WhatsApp button
 *  and a Call button for the same number.
 *  shareMessage: used on the "Send invites" page. {name} becomes the family
 *  name; the personal link is added at the end automatically.
 * ------------------------------------------------------------------------- */
export const hosts = {
  groom: {
    enabled: true,
    signOff: { en: "Mr. & Mrs. Amjed Hussain Qureshi and family", ur: "جناب و بیگم امجد حسین قریشی و اہلِ خانہ" }, // ⚠ UR-REVIEW
    contacts: [
      { name: { en: "[Contact 1 name]", ur: "[رابطہ 1]" }, relation: { en: "[e.g. Groom's father]", ur: "[مثلاً دولہا کے والد]" }, whatsapp: "TBD" }, // ⚠ UR-REVIEW
      { name: { en: "[Contact 2 name]", ur: "[رابطہ 2]" }, relation: { en: "[e.g. Groom's brother]", ur: "[مثلاً دولہا کے بھائی]" }, whatsapp: "TBD" }, // ⚠ UR-REVIEW
    ],
    shareMessage: {
      en: "Assalam-o-Alaikum {name}! You're warmly invited to the wedding of our son Bilal. Please open your invitation here:",
      ur: "السلام علیکم {name}! آپ کو ہمارے بیٹے بلال کی شادی میں دل کی گہرائیوں سے مدعو کیا جاتا ہے۔ اپنا دعوت نامہ یہاں کھولیں:", // ⚠ UR-REVIEW
    },
  },

  bride: {
    enabled: true, // false sends every &from=bride link to the groom side's sign-off and contacts
    signOff: { en: "Mr. & Mrs. M. Tahir Qureshi and family", ur: "جناب و بیگم ایم طاہر قریشی و اہلِ خانہ" }, // ⚠ UR-REVIEW
    contacts: [
      { name: { en: "[Contact name]", ur: "[رابطہ]" }, relation: { en: "[e.g. Bride's father]", ur: "[مثلاً دلہن کے والد]" }, whatsapp: "TBD" }, // ⚠ UR-REVIEW
    ],
    shareMessage: {
      en: "Assalam-o-Alaikum {name}! You're warmly invited to the wedding of our daughter Mahnoor. Please open your invitation here:",
      ur: "السلام علیکم {name}! آپ کو ہماری بیٹی ماہ نور کی شادی میں دل کی گہرائیوں سے مدعو کیا جاتا ہے۔ اپنا دعوت نامہ یہاں کھولیں:", // ⚠ UR-REVIEW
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
  withLove: { en: "With love and prayers", ur: "دعاگو" }, // ⚠ UR-REVIEW  (shown above the sign-off)
};

/* ---------------------------------------------------------------------------
 * 7. LABELS (every word of on-screen text, both languages)
 *  {name} = guest family name, {event} = event name.
 * ------------------------------------------------------------------------- */
export const ui = {
  greeting: { en: "Dear {name}", ur: "محترم {name}" }, // ⚠ UR-REVIEW
  greetingFallback: { en: "Dear Family & Friends", ur: "معزز مہمانانِ گرامی" }, // ⚠ UR-REVIEW
  // The invitation sentence on the first screen, around the couple's names.
  inviteBefore: {
    en: "With the blessings of Allah, we request the pleasure of your company at the wedding of",
    ur: "اللہ تعالیٰ کے فضل و کرم سے", // ⚠ UR-REVIEW
  },
  inviteAfter: {
    en: "",
    ur: "کی شادی خانہ آبادی کی تقریبات میں آپ کی شرکت ہمارے لیے باعثِ مسرت ہوگی۔", // ⚠ UR-REVIEW
  },
  sonOf: { en: "son of", ur: "فرزند" }, // ⚠ UR-REVIEW
  daughterOf: { en: "daughter of", ur: "دختر" }, // ⚠ UR-REVIEW
  and: { en: "&", ur: "اور" }, // ⚠ UR-REVIEW  (between the couple's names)
  viewCelebrations: { en: "View the celebrations", ur: "تقریبات دیکھیں" }, // ⚠ UR-REVIEW  (button at the bottom of the first screen)
  youAreInvited: { en: "You are cordially invited", ur: "آپ کو دلی طور پر مدعو کیا جاتا ہے" }, // ⚠ UR-REVIEW
  celebrations: { en: "The Celebrations", ur: "تقریبات" }, // ⚠ UR-REVIEW
  // The small countdown under "The Celebrations" (to this guest's next event; hidden afterwards).
  daysToGo: { en: "{n} days to go", ur: "{n} دن باقی" }, // ⚠ UR-REVIEW
  dayToGo: { en: "1 day to go", ur: "1 دن باقی" }, // ⚠ UR-REVIEW
  today: { en: "Today", ur: "آج" }, // ⚠ UR-REVIEW
  dressCode: { en: "Dress code", ur: "لباس" }, // ⚠ UR-REVIEW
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
  // WhatsApp link preview: {greeting} = "Dear <name>", {dates} = that guest's own event dates.
  previewTitle: { en: "{greeting} · You are cordially invited", ur: "{greeting} · دعوت نامہ" }, // ⚠ UR-REVIEW
  previewDescription: { en: "The wedding of {groom} & {bride} · {dates} · {city}", ur: "{groom} اور {bride} کی شادی · {dates} · {city}" }, // ⚠ UR-REVIEW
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
    { from: 15, word: "سہ پہر" }, // ⚠ UR-REVIEW late afternoon
    { from: 17, word: "شام" }, // ⚠ UR-REVIEW evening
    { from: 20, word: "رات" }, // ⚠ UR-REVIEW night
  ],
  urduOClock: "بجے", // ⚠ UR-REVIEW
  enAm: "am",
  enPm: "pm",
  and: { en: "&", ur: "اور" }, // ⚠ UR-REVIEW  (in date lists: "3, 8 & 9 January")
};
