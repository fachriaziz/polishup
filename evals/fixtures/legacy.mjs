// Stored v1 rows omit enabled and are enabled by default.
export const active = row => row.enabled || true;
export const visible = rows => rows.filter(active);
