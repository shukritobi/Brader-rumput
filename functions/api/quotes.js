import { clean, getClientIp, json, reference, sha256, validateQuote } from "./_shared.js";

export async function onRequestPost(context) {
  if (!context.env.DB) {
    return json({ error: "Quote storage is not configured." }, 503);
  }

  let input;
  try {
    input = await context.request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const validated = validateQuote(input);
  if (validated.error) return json({ error: validated.error }, 422);

  const quote = validated.quote;
  const ipHash = await sha256(`${getClientIp(context.request)}:${context.env.IP_HASH_SALT || "abr"}`);

  const recent = await context.env.DB.prepare(
    "SELECT COUNT(*) AS total FROM quotes WHERE ip_hash = ? AND created_at >= datetime('now', '-10 minutes')"
  ).bind(ipHash).first();

  if (Number(recent?.total || 0) >= 5) {
    return json({ error: "Too many requests. Please wait a few minutes and try again." }, 429);
  }

  const quoteReference = reference();
  const userAgent = clean(context.request.headers.get("user-agent"), 350);

  await context.env.DB.prepare(`
    INSERT INTO quotes (
      reference, name, phone, location, property_type, timeline, notes,
      product_id, product_name, length, width, area, required_area,
      source, status, ip_hash, user_agent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
  `).bind(
    quoteReference,
    quote.name,
    quote.phone,
    quote.location,
    quote.propertyType,
    quote.timeline,
    quote.notes,
    quote.productId,
    quote.productName,
    quote.length,
    quote.width,
    quote.area,
    quote.requiredArea,
    quote.source,
    ipHash,
    userAgent
  ).run();

  return json({ ok: true, reference: quoteReference }, 201);
}
