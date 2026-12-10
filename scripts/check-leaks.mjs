// Runs after `npm run build`. Makes sure no invite-level code (or the sender
// password) ended up inside the public JavaScript/CSS sent to browsers. If one
// did, anyone could read every level's events, so the build is stopped.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { levels } from "../content.js";

const dir = join(process.cwd(), ".next", "static");
const secrets = [...Object.keys(levels)];
if (process.env.SENDER_PASSWORD && process.env.SENDER_PASSWORD.length >= 6) secrets.push(process.env.SENDER_PASSWORD);

function* walk(d) {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

let leaks = 0;
let files = 0;
for (const file of walk(dir)) {
  if (!/\.(js|css|json|txt)$/.test(file)) continue;
  files++;
  const text = readFileSync(file, "utf8");
  for (const s of secrets) {
    if (text.includes(s)) {
      leaks++;
      console.error(`✖ "${s.slice(0, 3)}…" found in public file ${file}`);
    }
  }
}

if (leaks) {
  console.error("\nA secret invite code or password is in the public bundle. Only server files may import content.js.\n");
  process.exit(1);
}
console.log(`✔ Leak check: ${files} public files scanned, no invite codes or password found.`);
