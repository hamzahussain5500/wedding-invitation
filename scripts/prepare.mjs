// Runs before `npm run dev` and `npm run build`:
//  1. validates content.js (stops on errors, so a typo never goes live);
//  2. builds small font files containing only the characters the site needs:
//     - Urdu (Noto Nastaliq Urdu): the full Urdu alphabet + every character in
//       content.js, so any Urdu family name in a link still renders correctly;
//     - Arabic Bismillah (Amiri): just the Bismillah;
//     - Urdu display (Gulzar Nastaliq) for names and headings, same character set;
//     - Latin: Cinzel (engraved capitals), Pinyon Script (names), Lora (body).
//  All fonts are SIL Open Font License, self-hosted (no Google requests from guests).
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

import * as content from "../content.js";
import { report } from "./check-content.mjs";
import { collectStrings } from "./lib/validate-content.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "src", "fonts");
const mod = (p) => join(root, "node_modules", p);
mkdirSync(out, { recursive: true });

if (!report({ quiet: true })) process.exit(1);

// Urdu alphabet, extra letters, diacritics, Urdu/Arabic digits and punctuation.
const URDU_BASE =
  "آأإابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکكگلمنںوؤہھءیيےۓئۂۃةى" +
  "ًٌٍَُِّْٰٕٖٓٔٗ٘" +
  "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩0123456789" +
  "،؛؟۔٪٫٬ـ!\"'()-.,:;?/&+·‌‍ ";

const allText = collectStrings(content).map(([, s]) => s).join("");
const arabicFromContent = Array.from(new Set(allText)).filter((ch) => /[؀-ۿﭐ-﷿ﹰ-﻿]/.test(ch)).join("");

async function subset(src, text, dest) {
  const buf = readFileSync(mod(src));
  const result = await subsetFont(buf, text, { targetFormat: "woff2" });
  writeFileSync(join(out, dest), result);
  return Math.round(result.length / 1024);
}

const urduKb = await subset(
  "@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-400-normal.woff2",
  URDU_BASE + arabicFromContent,
  "urdu-nastaliq.woff2",
);
const gulzarKb = await subset(
  "@fontsource/gulzar/files/gulzar-arabic-400-normal.woff2",
  URDU_BASE + arabicFromContent,
  "urdu-gulzar.woff2",
);
const bismillahKb = await subset("@fontsource/amiri/files/amiri-arabic-400-normal.woff2", content.bismillah, "bismillah-amiri.woff2");
for (const [from, to] of [
  ["@fontsource/cinzel/files/cinzel-latin-600-normal.woff2", "cinzel-600.woff2"],
  ["@fontsource/cinzel/files/cinzel-latin-700-normal.woff2", "cinzel-700.woff2"],
  ["@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff2", "pinyon-script.woff2"],
  ["@fontsource/lora/files/lora-latin-400-normal.woff2", "lora-400.woff2"],
  ["@fontsource/lora/files/lora-latin-400-italic.woff2", "lora-400-italic.woff2"],
  ["@fontsource/lora/files/lora-latin-600-normal.woff2", "lora-600.woff2"],
]) copyFileSync(mod(from), join(out, to));

console.log(`✔ content.js valid · fonts ready (Urdu ${urduKb} KB, Urdu display ${gulzarKb} KB, Bismillah ${bismillahKb} KB). Run "npm run check" to list placeholders.`);
