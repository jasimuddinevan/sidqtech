import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim() ?? "";
const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim() ?? "";

if (!accountId || !databaseId || !apiToken) {
  console.error(
    "Missing D1 credentials in .env.local (need CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, and CLOUDFLARE_API_TOKEN)."
  );
  process.exit(1);
}

const schemaPath = resolve(process.cwd(), "db/schema.sql");
const sql = readFileSync(schemaPath, "utf8");

const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
  accountId
)}/d1/database/${encodeURIComponent(databaseId)}/query`;

async function runD1(querySql) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql: querySql }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    const details =
      data.errors?.map((e) => `${e.code}: ${e.message}`).join("; ") || `HTTP ${res.status}`;
    throw new Error(details);
  }
  return data.result ?? [];
}

async function main() {
  console.log("Applying db/schema.sql to Cloudflare D1...");
  await runD1(sql);

  const tablesRes = await runD1(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf_%' ORDER BY name;"
  );
  const tableNames = (tablesRes[0]?.results ?? []).map((row) => row.name);
  console.log("D1 connected and verified. Active tables:", tableNames.join(", ") || "(none)");
}

main().catch((err) => {
  console.error("Failed to initialize Cloudflare D1:", err instanceof Error ? err.message : err);
  process.exit(1);
});
