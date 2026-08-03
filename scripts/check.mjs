import { access, readFile } from "node:fs/promises";

const required = [
  "index.html",
  "admin.html",
  "functions/api/_shared.js",
  "functions/api/quotes.js",
  "functions/api/admin/quotes.js",
  "functions/api/admin/quotes/[id].js",
  "migrations/0001_create_quotes.sql",
  "wrangler.jsonc",
  "_headers"
];

for (const file of required) await access(file);

const index = await readFile("index.html", "utf8");
const admin = await readFile("admin.html", "utf8");
const migration = await readFile("migrations/0001_create_quotes.sql", "utf8");

const assertions = [
  [index.includes("Smart quote builder"), "Public quote builder marker missing"],
  [index.includes("40MM Natural Green"), "Catalog content missing"],
  [index.includes("/api/quotes"), "Public API integration missing"],
  [admin.includes("Quote Desk"), "Admin dashboard marker missing"],
  [admin.includes("/api/admin/quotes"), "Admin API integration missing"],
  [migration.includes("CREATE TABLE IF NOT EXISTS quotes"), "Quote migration missing"]
];

for (const [condition, message] of assertions) {
  if (!condition) throw new Error(message);
}

console.log(`✓ ${required.length} required files found`);
console.log("✓ Storefront, quote builder and Quote Desk markers verified");
