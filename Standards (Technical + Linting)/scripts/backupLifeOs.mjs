// Backs up what git does not hold (HARNESS_BACKLOG H-19), then proves the dump restores. One run:
// per module database, a pg_dump taken inside a snapshot whose row counts are recorded, restored
// into a scratch `<db>_restore_drill` and compared table by table; plus every module's .env, the
// root .mcp.json and the user memory folder. Writes a dated folder under OneDrive, keeps the
// newest KEEP_RUNS, and writes last-run.json, which checkBackupStatusHook.mjs reads at start-up.
// Usage: node backupLifeOs.mjs [--dest <folder>] [--keep <n>]
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const { Client } = createRequire(path.join(REPO_ROOT, "package.json"))("pg");
const KEEP_RUNS = 14;
const DRILL_SUFFIX = "_restore_drill";
const RUN_FOLDER = /^\d{4}-\d{2}-\d{2}_\d{4}$/;
const PASSWORD_KEY = "CDS_REQUIRES_DB_CREDENTIALS_PASSWORD";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 && args[at + 1] ? args[at + 1] : fallback;
};
const oneDrive = process.env.OneDrive ?? path.join(os.homedir(), "OneDrive");
const BACKUP_ROOT = path.resolve(option("dest", path.join(oneDrive, "Life OS Backups")));
const keep = Number(option("keep", KEEP_RUNS));

const stamp = () => {
  const now = new Date();
  const pad = value => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
};

// A module that runs on Postgres declares it in its cds block; its password lives only in its .env.
const findDatabases = () => {
  const { workspaces = [] } = JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
  return workspaces.flatMap(module => {
    const moduleDir = path.join(REPO_ROOT, module);
    const pkgFile = path.join(moduleDir, "package.json");
    if (!existsSync(pkgFile)) return [];
    const db = JSON.parse(readFileSync(pkgFile, "utf8")).cds?.requires?.db;
    if (db?.kind !== "postgres" || !db.credentials?.database) return [];
    const envFile = path.join(moduleDir, ".env");
    const envText = existsSync(envFile) ? readFileSync(envFile, "utf8") : "";
    const password = envText.match(new RegExp(`^${PASSWORD_KEY}=(.*)$`, "m"))?.[1].trim() ?? db.credentials.password ?? "";
    return [{ module, credentials: { ...db.credentials, password } }];
  });
};

// PATH first, then the newest install under Program Files, so the task needs no PATH edit.
const findPgBin = () => {
  if (process.env.PG_BIN) return process.env.PG_BIN;
  const exe = process.platform === "win32" ? ".exe" : "";
  const onPath = (process.env.PATH ?? "").split(path.delimiter).find(dir => existsSync(path.join(dir, `pg_dump${exe}`)));
  if (onPath) return onPath;
  const installRoot = path.join(process.env.ProgramFiles ?? "", "PostgreSQL");
  const versions = existsSync(installRoot) ? readdirSync(installRoot).filter(name => /^\d+$/.test(name)).sort((a, b) => b - a) : [];
  const found = versions.map(version => path.join(installRoot, version, "bin")).find(dir => existsSync(path.join(dir, `pg_dump${exe}`)));
  if (!found) throw new Error("pg_dump not found: put PostgreSQL's bin folder on PATH or set PG_BIN");
  return found;
};

// The child gets its own password and never the caller's CDS one: a Financial Planner shell
// would otherwise hand the planner's password to project_tracker's login.
const runPgTool = (pgBin, tool, toolArgs, credentials) =>
  new Promise((resolve, reject) => {
    const env = { ...process.env, PGPASSWORD: credentials.password };
    delete env[PASSWORD_KEY];
    const child = spawn(path.join(pgBin, tool), toolArgs, { env });
    let stderr = "";
    child.stderr.on("data", chunk => (stderr += chunk));
    child.on("error", reject);
    child.on("close", code => (code === 0 ? resolve() : reject(new Error(`${tool} exited ${code}: ${stderr.trim()}`))));
  });

const connect = async (credentials, database = credentials.database) => {
  const client = new Client({ ...credentials, database });
  await client.connect();
  return client;
};

const countRows = async client => {
  const { rows } = await client.query(
    `select table_schema, table_name from information_schema.tables
     where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema')
     order by 1, 2`,
  );
  const counts = {};
  for (const { table_schema: schema, table_name: table } of rows) {
    const ident = `${client.escapeIdentifier(schema)}.${client.escapeIdentifier(table)}`;
    const result = await client.query(`select count(*)::bigint as n from ${ident}`);
    counts[`${schema}.${table}`] = Number(result.rows[0].n);
  }
  return counts;
};

// The counts and the dump read one exported snapshot, so a write between them cannot fail the drill.
const dumpDatabase = async (pgBin, { credentials }, file) => {
  const client = await connect(credentials);
  try {
    await client.query("begin isolation level repeatable read read only");
    const { rows } = await client.query("select pg_export_snapshot() as snapshot");
    const counts = await countRows(client);
    const { host, port, user, database } = credentials;
    await runPgTool(pgBin, "pg_dump", ["-h", host, "-p", String(port), "-U", user, "-Fc", `--snapshot=${rows[0].snapshot}`, "-f", file, database], credentials);
    return counts;
  } finally {
    await client.query("rollback").catch(() => undefined);
    await client.end();
  }
};

// Restores into a scratch database only: the name is the live one plus DRILL_SUFFIX, checked here.
const drillRestore = async (pgBin, { credentials }, file, expected) => {
  const scratch = `${credentials.database}${DRILL_SUFFIX}`;
  if (!scratch.endsWith(DRILL_SUFFIX) || scratch === credentials.database) throw new Error(`refusing drill target ${scratch}`);
  const admin = await connect(credentials);
  const dropScratch = () => admin.query(`drop database if exists ${admin.escapeIdentifier(scratch)} with (force)`);
  try {
    await dropScratch();
    await admin.query(`create database ${admin.escapeIdentifier(scratch)}`);
    const { host, port, user } = credentials;
    await runPgTool(pgBin, "pg_restore", ["-h", host, "-p", String(port), "-U", user, "--no-owner", "--no-privileges", "--exit-on-error", "-d", scratch, file], credentials);
    const restored = await connect(credentials, scratch);
    const actual = await countRows(restored).finally(() => restored.end());
    const tables = new Set([...Object.keys(expected), ...Object.keys(actual)]);
    const mismatches = [...tables].filter(table => expected[table] !== actual[table]).map(table => ({ table, expected: expected[table] ?? null, restored: actual[table] ?? null }));
    return { tables: tables.size, rows: Object.values(expected).reduce((sum, n) => sum + n, 0), mismatches };
  } finally {
    await dropScratch().catch(() => undefined);
    await admin.end();
  }
};

const copyFiles = runDir => {
  const filesDir = path.join(runDir, "files");
  const slug = REPO_ROOT.replace(/[^A-Za-z0-9]/g, "-");
  const memoryDir = path.join(os.homedir(), ".claude", "projects", slug.charAt(0).toLowerCase() + slug.slice(1), "memory");
  const sources = [
    ...findDatabaseModules().map(module => [path.join(REPO_ROOT, module, ".env"), path.join(filesDir, module, ".env")]),
    [path.join(REPO_ROOT, ".mcp.json"), path.join(filesDir, ".mcp.json")],
    [memoryDir, path.join(filesDir, "memory")],
  ];
  const copied = [];
  for (const [from, to] of sources) {
    if (!existsSync(from)) continue;
    cpSync(from, to, { recursive: true });
    copied.push(path.relative(filesDir, to));
  }
  return copied;
};

const findDatabaseModules = () => {
  const { workspaces = [] } = JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
  return workspaces.filter(module => existsSync(path.join(REPO_ROOT, module, ".env")));
};

const pruneOldRuns = () => {
  const runs = readdirSync(BACKUP_ROOT).filter(name => RUN_FOLDER.test(name)).sort().reverse();
  for (const old of runs.slice(keep)) rmSync(path.join(BACKUP_ROOT, old), { recursive: true, force: true });
  return runs.slice(keep);
};

const runDir = path.join(BACKUP_ROOT, stamp());
const report = { startedAt: new Date().toISOString(), folder: runDir, databases: [], files: [], pruned: [], ok: false };
try {
  mkdirSync(runDir, { recursive: true });
  const pgBin = findPgBin();
  for (const target of findDatabases()) {
    const file = path.join(runDir, `${target.credentials.database}.dump`);
    const entry = { module: target.module, database: target.credentials.database, dump: path.basename(file) };
    report.databases.push(entry);
    try {
      entry.counts = await dumpDatabase(pgBin, target, file);
      entry.drill = await drillRestore(pgBin, target, file, entry.counts);
      entry.ok = entry.drill.mismatches.length === 0;
    } catch (error) {
      entry.ok = false;
      entry.error = error.message;
    }
  }
  report.files = copyFiles(runDir);
  report.pruned = pruneOldRuns();
  report.ok = report.databases.length > 0 && report.databases.every(entry => entry.ok);
} catch (error) {
  report.error = error.message;
}
report.finishedAt = new Date().toISOString();
mkdirSync(BACKUP_ROOT, { recursive: true });
writeFileSync(path.join(runDir, "manifest.json"), `${JSON.stringify(report, null, 2)}\n`);
const lastRun = { ...report, databases: report.databases.map(({ counts, ...rest }) => rest) };
writeFileSync(path.join(BACKUP_ROOT, "last-run.json"), `${JSON.stringify(lastRun, null, 2)}\n`);
for (const entry of report.databases) {
  const detail = entry.error ?? `${entry.drill.tables} tables, ${entry.drill.rows} rows, ${entry.drill.mismatches.length} mismatch(es)`;
  console.log(`${entry.ok ? "PASS" : "FAIL"} ${entry.database}: ${detail}`);
}
if (report.error) console.log(`FAIL run: ${report.error}`);
console.log(`${report.ok ? "Backup OK" : "Backup FAILED"} -> ${runDir}`);
process.exitCode = report.ok ? 0 : 1;
