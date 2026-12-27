import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const prismaCli = resolve(root, "node_modules/prisma/build/index.js");
const nextCli = resolve(root, "node_modules/next/dist/bin/next");

function run(script, args) {
  if (!existsSync(script)) {
    console.error(`Required executable was not found: ${script}`);
    process.exit(1);
  }

  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    env: process.env,
    stdio: "inherit",
  });

  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (process.env.DATABASE_URL) {
  console.log("[Webnext] DATABASE_URL detected. Applying database migrations...");
  run(prismaCli, ["migrate", "deploy"]);
  console.log("[Webnext] Seeding initial portfolio data when missing...");
  run(resolve(root, "scripts/seed.mjs"), []);
} else {
  console.warn("[Webnext] DATABASE_URL is not set. Public pages will use fallback portfolio data; admin data and order storage remain unavailable.");
}

run(nextCli, ["start", "--hostname", "0.0.0.0"]);
