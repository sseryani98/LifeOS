// Registers (or removes) the daily Windows scheduled task that runs backupLifeOs.mjs. A tracked
// installer rather than a committed config, like installDefectSweepTask.mjs (D-32).
// StartWhenAvailable is why this goes through PowerShell, not schtasks: a PC that is off at the
// set time backs up at next boot instead of skipping the day.
// Usage: node installBackupTask.mjs [--time 02:00] [--uninstall]
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const RUNNER = path.join(SCRIPT_DIR, "backupLifeOs.mjs");
const TASK = "LifeOS Backup";
const DEFAULT_TIME = "02:00";

const args = process.argv.slice(2);
const at = args.indexOf("--time");
const time = at >= 0 && args[at + 1] ? args[at + 1] : DEFAULT_TIME;
const quote = value => `'${value.replace(/'/g, "''")}'`;

const script = args.includes("--uninstall")
  ? `Unregister-ScheduledTask -TaskName ${quote(TASK)} -Confirm:$false`
  : [
      `$action = New-ScheduledTaskAction -Execute ${quote(process.execPath)} -Argument ${quote(`"${RUNNER}"`)} -WorkingDirectory ${quote(SCRIPT_DIR)}`,
      `$trigger = New-ScheduledTaskTrigger -Daily -At ${quote(time)}`,
      "$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries",
      `Register-ScheduledTask -TaskName ${quote(TASK)} -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null`,
    ].join("; ");

execFileSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], { stdio: "inherit" });
console.log(args.includes("--uninstall") ? `Removed "${TASK}".` : `Scheduled "${TASK}" daily at ${time}, catching up after a missed run. Remove with --uninstall.`);
