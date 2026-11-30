const cache = new Map(), pending = new Map();
const key = text => text.normalize('NFC').trim();
export function cachedExample(text) { return cache.get(key(text || '')); }
export function translateExample(text) {
  const id = key(text);
  if (cache.has(id)) return Promise.resolve(cache.get(id));
  if (!pending.has(id)) pending.set(id, window.haru.translateExample(id).then(value => { cache.set(id, value); return value; }).finally(() => pending.delete(id)));
  return pending.get(id);
}
