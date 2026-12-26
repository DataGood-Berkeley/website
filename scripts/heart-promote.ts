// Copy the heart's staging settings (config/heart.staging.json) over the live
// settings the site uses (config/heart.json).
//
// LOCAL ONLY: this script reads and writes two files in this folder. It makes
// no git calls (no add, commit or push) and no network requests. Committing the
// promoted config is a separate step, done only when you ask for it.
//
//   npm run heart:promote             promote staging -> live
//   npm run heart:promote -- --dry-run   show what would change, write nothing
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { diffConfig, sanitizeConfig } from "../lib/heart/params.ts";

const root = path.resolve(import.meta.dirname, "..");
const LIVE = path.join(root, "config/heart.json");
const STAGING = path.join(root, "config/heart.staging.json");
const dryRun = process.argv.includes("--dry-run");

if (!existsSync(STAGING)) {
  console.error("No staging settings found (config/heart.staging.json).");
  console.error("Open http://localhost:3000/?tune under `npm run dev`, adjust the heart, and click Save to staging.");
  process.exit(1);
}

const read = (file: string) => sanitizeConfig(JSON.parse(readFileSync(file, "utf8")));
const live = existsSync(LIVE) ? read(LIVE) : sanitizeConfig({});
const staging = read(STAGING);
const changes = diffConfig(live, staging);

if (!changes.length) {
  console.log("Staging matches live. Nothing to promote.");
  process.exit(0);
}

console.log(`${changes.length} setting${changes.length === 1 ? "" : "s"} ${dryRun ? "would change" : "changing"}:`);
for (const c of changes) console.log(`  ${c.key.padEnd(16)} ${c.from} -> ${c.to}`);

if (dryRun) {
  console.log("\nDry run: config/heart.json not changed.");
  process.exit(0);
}

const tmp = `${LIVE}.${process.pid}.tmp`;
writeFileSync(tmp, JSON.stringify(staging, null, 2) + "\n");
renameSync(tmp, LIVE);
console.log("\nPromoted to config/heart.json (local file only; nothing committed or pushed).");
