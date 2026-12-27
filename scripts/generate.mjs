import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const prismaCli = resolve(root, "node_modules/prisma/build/index.js");
if (!existsSync(prismaCli)) {
  console.error("Prisma CLI is not installed. Run npm install first.");
  process.exit(1);
}

// Prisma Client generation does not connect to the database. A local placeholder
// URL lets CI and Railway build the app before a PostgreSQL service is attached.
const env = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://build:build@127.0.0.1:5432/webnext_build",
};

const result = spawnSync(process.execPath, [prismaCli, "generate"], {
  cwd: root,
  env,
  stdio: "inherit",
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);
