// One-off migration runner: applies supabase/migrations/*.sql, in order,
// against SUPABASE_DB_URL (loaded from .env.local). Re-runnable — every
// statement in 0001_init.sql uses IF NOT EXISTS / OR REPLACE.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..");

for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const dbUrl = process.env.SUPABASE_DB_URL;
if (!dbUrl) {
  console.error("SUPABASE_DB_URL is not set in .env.local");
  process.exit(1);
}

const migrationsDir = path.join(root, "supabase", "migrations");
const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();

const client = new Client({ connectionString: dbUrl });
await client.connect();
try {
  for (const file of files) {
    console.log("Applying " + file + " ...");
    const sql = readFileSync(path.join(migrationsDir, file), "utf8");
    await client.query(sql);
    console.log("  ok");
  }
  const { rows } = await client.query(
    `select table_name from information_schema.tables where table_schema = 'public' order by table_name`
  );
  console.log("\npublic tables now:", rows.map((r) => r.table_name).join(", "));
} finally {
  await client.end();
}
