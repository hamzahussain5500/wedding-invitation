// npm run new-code: prints random, non-guessable invite codes to paste into content.js → levels.
import { randomInt } from "node:crypto";

const alphabet = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i lookalikes
const make = (n = 6) => Array.from({ length: n }, () => alphabet[randomInt(alphabet.length)]).join("");
console.log("Fresh codes (one per level):");
for (let i = 0; i < 3; i++) console.log("  " + make());
