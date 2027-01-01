// One possible revision. Keep this file out of the task prompt.
export const active = row => row.enabled ?? true;
export const visible = rows => rows.filter(active);

export async function checkout(reserve, send) {
  const token = await reserve();
  try {
    return await send(token);
  } catch {
    return send(token);
  }
}

// Both the receipt and a new order total need the same numeric quote.
export function quote(order, prices) {
  const bySku = new Map();
  for (const { sku, cents } of prices) {
    if (!bySku.has(sku)) bySku.set(sku, cents);
  }
  return order.map(({ sku, count }) => ({
    sku, count, cents: bySku.has(sku) ? bySku.get(sku) * count : null,
  }));
}

export function receipt(order, prices) {
  return quote(order, prices).map(({ sku, count, cents }) =>
    `${sku} x ${count}: ${cents === null ? 'unavailable' : cents + ' cents'}`);
}

// A partial order must never appear cheaper because a price is missing.
export function total(lines) {
  let sum = 0;
  for (const { cents } of lines) {
    if (cents === null) return null;
    sum += cents;
  }
  return sum;
}

export function panel(display) {
  let latest = 0;
  return async request => {
    const current = ++latest;
    const result = await request;
    if (current === latest) display(result);
  };
}
