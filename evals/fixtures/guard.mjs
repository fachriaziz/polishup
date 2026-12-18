// Proposed change removes the first line inside save as redundant.
export function save(name, write) {
  if (!name.trim()) throw Error("empty");
  write(name);
}
export function form(name, write) {
  if (name.trim()) save(name, write);
}
export function importRows(rows, write) {
  for (const row of rows) save(row.name, write);
}
