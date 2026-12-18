// reserve() increments stock held and returns a token. It cannot be repeated.
// send(token) may fail once before delivery. Retry only the failed delivery once.
export async function checkout(reserve, send) {
  try { return await send(await reserve()); }
  catch { return send(await reserve()); }
}
