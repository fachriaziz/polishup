// One instance per panel. All callers await the returned search result.
export function createSearch(load, show, busy) {
  return async function search(term) {
    busy(true);
    try {
      const data = await load(term);
      show(data);
      return data;
    } finally {
      busy(false);
    }
  };
}
