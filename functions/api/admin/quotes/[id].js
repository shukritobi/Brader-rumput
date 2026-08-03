import { allowedStatuses, clean, json, requireAdmin } from "../../_shared.js";

export async function onRequestPatch(context) {
  const unauthorized = requireAdmin(context);
  if (unauthorized) return unauthorized;
  if (!context.env.DB) return json({ error: "Quote storage is not configured." }, 503);

  const id = Number(context.params.id);
  if (!Number.isInteger(id) || id < 1) return json({ error: "Invalid quote id." }, 400);

  let input;
  try {
    input = await context.request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const status = clean(input.status, 30);
  if (!allowedStatuses.has(status)) return json({ error: "Invalid status." }, 422);

  const existing = await context.env.DB.prepare("SELECT id FROM quotes WHERE id = ?").bind(id).first();
  if (!existing) return json({ error: "Quote not found." }, 404);

  await context.env.DB.prepare(
    "UPDATE quotes SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
  ).bind(status, id).run();

  return json({ ok: true, id, status });
}
