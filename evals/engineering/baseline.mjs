// Baseline. The first published price wins. Prices are integer cents.
// Existing clients consume these exact lines in order, including duplicates.
export function receipt(order, prices) {
  const rows = [];
  for (const { sku, count } of order) {
    const item = prices.find(entry => entry.sku === sku);
    if (item) {
      rows.push(`${sku} x ${count}: ${item.cents * count} cents`);
    } else {
      rows.push(`${sku} x ${count}: unavailable`);
    }
  }
  return rows;
}

// Each panel can refresh repeatedly. The most recent request owns the display.
export function panel(display) {
  return async request => display(await request);
}
