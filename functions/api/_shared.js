export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

export function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

export function number(value, min = 0, max = 100000) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

export async function sha256(value) {
  const bytes = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function getClientIp(request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("x-forwarded-for") || "unknown";
}

export function reference() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const random = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `ABR-${date}-${random}`;
}

export function constantTimeEqual(a = "", b = "") {
  const left = new TextEncoder().encode(String(a));
  const right = new TextEncoder().encode(String(b));
  const length = Math.max(left.length, right.length);
  let mismatch = left.length ^ right.length;
  for (let index = 0; index < length; index += 1) {
    mismatch |= (left[index] || 0) ^ (right[index] || 0);
  }
  return mismatch === 0;
}

export function requireAdmin(context) {
  const expected = context.env.ADMIN_TOKEN;
  const supplied = context.request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!expected || !constantTimeEqual(supplied, expected)) {
    return json({ error: "Unauthorized" }, 401);
  }
  return null;
}

export const allowedStatuses = new Set(["new", "contacted", "site-visit", "quoted", "won", "lost"]);

export function validateQuote(input) {
  const quote = {
    name: clean(input.name, 100),
    phone: clean(input.phone, 40),
    location: clean(input.location, 180),
    propertyType: clean(input.propertyType, 80),
    timeline: clean(input.timeline, 80),
    notes: clean(input.notes, 1500),
    website: clean(input.website, 100),
    productId: clean(input.productId, 80),
    productName: clean(input.productName, 120),
    source: clean(input.source || "website", 40),
    length: number(input.length, 0.1, 10000),
    width: number(input.width, 0.1, 10000),
    area: number(input.area, 0.01, 10000000),
    requiredArea: number(input.requiredArea, 0.01, 10000000),
  };

  if (quote.website) return { error: "Unable to process request." };
  if (!quote.name || !quote.phone || !quote.location || !quote.productId || !quote.productName) {
    return { error: "Please complete all required fields." };
  }
  if (!/^[+\d][\d\s()-]{6,38}$/.test(quote.phone)) {
    return { error: "Please enter a valid phone number." };
  }
  if ([quote.length, quote.width, quote.area, quote.requiredArea].some((value) => value === null)) {
    return { error: "Invalid site measurements." };
  }
  const calculatedArea = quote.length * quote.width;
  if (Math.abs(calculatedArea - quote.area) > Math.max(0.5, calculatedArea * 0.03)) {
    return { error: "Site measurements do not match the calculated area." };
  }
  if (quote.requiredArea < quote.area || quote.requiredArea > quote.area * 1.2) {
    return { error: "Material allowance is outside the accepted range." };
  }
  return { quote };
}
