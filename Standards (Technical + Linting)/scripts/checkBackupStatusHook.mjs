// SessionStart hook: a backup that stopped running, or whose restore drill failed, is said out
// loud at the start of the next session instead of being found the day a database is lost (H-19).
// Silent when the last run passed within MAX_AGE_HOURS. Never blocks a session: it only prints.
import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const MAX_AGE_HOURS = 48;
const HOUR_MS = 3_600_000;
const oneDrive = process.env.OneDrive ?? path.join(os.homedir(), "OneDrive");
const STATUS = path.join(oneDrive, "Life OS Backups", "last-run.json");
const FIX = "Run `node \"Standards (Technical + Linting)/scripts/backupLifeOs.mjs\"` and read its output.";

const warn = reason => console.log(`Life OS backup warning: ${reason} ${FIX}`);

if (!existsSync(STATUS)) {
  warn(`no backup has run (${STATUS} is missing).`);
} else {
  try {
    const run = JSON.parse(readFileSync(STATUS, "utf8"));
    const ageHours = (Date.now() - Date.parse(run.finishedAt)) / HOUR_MS;
    const failed = (run.databases ?? []).filter(entry => !entry.ok).map(entry => entry.database);
    if (!run.ok) warn(`the last run failed (${failed.join(", ") || run.error || "unknown cause"}).`);
    else if (!(ageHours <= MAX_AGE_HOURS)) warn(`the last good run is ${Math.round(ageHours)} hours old.`);
  } catch (error) {
    warn(`last-run.json is unreadable (${error.message}).`);
  }
}
