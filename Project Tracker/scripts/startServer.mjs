#!/usr/bin/env node
// Starts `cds` with this module's `.env` laid over the inherited environment. The
// editor that spawns the terminal can carry Financial Planner's DB password, and CAP
// ranks the process env above `.env`, so every read fails as a pool timeout.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

/** Where this module's root sits, derived from this file rather than the cwd. */
const MODULE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** The module's gitignored environment file. */
const ENV_FILE = join(MODULE_ROOT, ".env");

/**
 * Returns the environment `cds` runs under: the inherited one, with every key the
 * module's `.env` declares taking its value from there.
 * @returns The merged environment.
 */
function buildEnvironment() {
  if (!existsSync(ENV_FILE)) return process.env;
  return { ...process.env, ...parseEnv(readFileSync(ENV_FILE, "utf8")) };
}

/**
 * Runs `cds` with the arguments the npm script passed, and exits with its code.
 * One command string under a shell, because the global `cds` is a `.cmd` shim on
 * Windows; the arguments come only from package.json.
 */
function startServer() {
  const command = ["cds", ...process.argv.slice(2)].join(" ");
  const child = spawn(command, {
    cwd: MODULE_ROOT,
    env: buildEnvironment(),
    shell: true,
    stdio: "inherit",
  });
  child.on("exit", code => process.exit(code ?? 1));
}

startServer();
