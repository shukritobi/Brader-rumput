import { allowedStatuses, json, requireAdmin } from "../_shared.js";

export async function onRequestGet(context) {
  const unauthorized = requireAdmin(context);
  if (unauthorized) return unauthorized;
  if (!context.env.DB) return json({ error: "Quote storage is not configured." }, 503);

  const url = new URL(context.request.url);
  const requestedStatus = (url.searchParams.get("status") || "all").trim();
  const search = (url.searchParams.get("search") || "").trim().slice(0, 120);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 250, 1), 500);

  const clauses = [];
  const bindings = [];

  if (requestedStatus !== "all") {
    if (!allowedStatuses.has(requestedStatus)) return json({ error: "Invalid status." }, 400);
    clauses.push("status = ?");
    bindings.push(requestedStatus);
  }

  if (search) {
    clauses.push("(name LIKE ? OR phone LIKE ? OR location LIKE ? OR product_name LIKE ? OR reference LIKE ?)");
    const term = `%${search.replaceAll("%", "\\%").replaceAll("_", "\\_")}%`;
    bindings.push(term, term, term, term, term);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const statement = context.env.DB.prepare(`
    SELECT id, reference, name, phone, location, property_type, timeline, notes,
           product_id, product_name, length, width, area, required_area,
           source, status, created_at, updated_at
    FROM quotes
    ${where}
    ORDER BY created_at DESC
    LIMIT ?
  `).bind(...bindings, limit);

  const result = await statement.all();
  return json({ quotes: result.results || [], count: result.results?.length || 0 });
}
