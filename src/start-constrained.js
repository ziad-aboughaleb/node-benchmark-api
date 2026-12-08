#!/usr/bin/env node
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, "../..");

const args = [
  "--user",
  "--scope",
  "-p",
  "AllowedCPUs=0-3",
  "-p",
  "CPUQuota=400%",
  "-p",
  "MemoryMax=8G",
  "npm",
  "start",
];

const child = spawn("systemd-run", args, {
  cwd: projectRoot,
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "production" },
});

child.on("exit", (code, signal) => {
  if (signal) {
    console.error(`Server process killed by signal: ${signal}`);
  } else if (code !== 0) {
    console.error(`Server exited with code: ${code}`);
  }
  process.exit(code || 0);
});

child.on("error", (err) => {
  console.error("Failed to start constrained server:", err);
  process.exit(1);
});

process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));

console.log("Starting server with systemd constraints (4 CPUs, 8GB RAM)...");
console.log("Command:", "systemd-run", args.join(" "));
