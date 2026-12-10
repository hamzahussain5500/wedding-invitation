// npm run check: validates content.js and lists what is still a placeholder.
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import * as content from "../content.js";
import { validateContent } from "./lib/validate-content.mjs";

export function report({ quiet = false } = {}) {
  const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
  const { errors, warnings } = validateContent(content, { fileExists: (p) => existsSync(join(publicDir, p)) });
  if (!quiet || errors.length) {
    for (const w of warnings) console.log(`  ⚠  ${w}`);
    for (const e of errors) console.error(`  ✖  ${e}`);
  }
  if (errors.length) {
    console.error(`\ncontent.js has ${errors.length} problem(s) to fix (marked ✖ above).\n`);
    return false;
  }
  if (!quiet) console.log(`\n✔ content.js is valid${warnings.length ? ` (${warnings.length} reminder(s) above)` : ""}.`);
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(report() ? 0 : 1);
}
