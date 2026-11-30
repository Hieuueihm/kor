const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

function splitText(text, limit = 450) {
  const chunks = []; let chunk = '';
  for (const token of text.split(/(\s+)/u)) {
    if (Buffer.byteLength(chunk + token, 'utf8') <= limit) { chunk += token; continue; }
    if (chunk.trim()) chunks.push(chunk.trim()); chunk = '';
    for (const letter of token) {
      if (Buffer.byteLength(chunk + letter, 'utf8') > limit) { if (chunk.trim()) chunks.push(chunk.trim()); chunk = ''; }
      chunk += letter;
    }
  }
  if (chunk.trim()) chunks.push(chunk.trim());
  return chunks;
}
function validateCache(value) {
  if (!value || value.version !== 1 || !value.entries || typeof value.entries !== 'object' || Array.isArray(value.entries) || Object.keys(value.entries).length > 30000) throw new Error('Tệp nghĩa ví dụ không hợp lệ.');
  for (const [key, item] of Object.entries(value.entries)) if (!/^[a-f0-9]{64}$/.test(key) || !item || typeof item.text !== 'string' || item.text.length > 10000 || typeof item.translation !== 'string' || !item.translation.trim() || item.translation.length > 30000 || !['MyMemory', 'Microsoft Translator'].includes(item.source) || !Number.isFinite(item.at)) throw new Error('Bản dịch ví dụ không hợp lệ.');
  return value;
}
function createTranslations({ root, write, microsoft, fetcher = (...args) => globalThis.fetch(...args) }) {
  const file = path.join(root, 'example-translations.json');
  let loaded, queue = Promise.resolve(), blockedUntil = 0, pending = 0;
  const inflight = new Map();
  const load = () => loaded ||= fs.readFile(file, 'utf8').then(text => validateCache(JSON.parse(text))).catch(error => { if (error.code === 'ENOENT') return { version: 1, entries: {} }; loaded = null; throw error; });
  const keyFor = text => crypto.createHash('sha256').update(text).digest('hex');
  const persist = value => write(file, value);
  async function perform(text) {
    const cache = await load(), key = keyFor(text);
    if (cache.entries[key]?.text === text) return cache.entries[key];
    let translation, source;
    const official = await microsoft?.(text);
    if (official) { translation = official; source = 'Microsoft Translator'; }
    else {
      if (Date.now() < blockedUntil) throw new Error('Dịch miễn phí đang tạm giới hạn. Bản đã lưu vẫn dùng được; thử lại sau hoặc cấu hình Microsoft Translator.');
      const translated = [];
      for (const chunk of splitText(text)) {
        let response;
        try { response = await fetcher('https://api.mymemory.translated.net/get?' + new URLSearchParams({ q: chunk, langpair: 'ko|vi' }), { signal: AbortSignal.timeout(20000) }); }
        catch { throw new Error('Chưa kết nối được dịch câu. Kiểm tra mạng rồi bấm Thử dịch lại.'); }
        if (!response.ok) {
          if (response.status === 429 || response.status === 403) blockedUntil = Date.now() + 60000;
          throw new Error('Dịch câu tạm bận hoặc hết hạn mức miễn phí. Thử lại sau hoặc cấu hình Microsoft Translator.');
        }
        const data = await response.json();
        if (data.quotaFinished || Number(data.responseStatus) === 429 || Number(data.responseStatus) === 403) {
          blockedUntil = Date.now() + 60000;
          throw new Error('Dịch miễn phí đã chạm hạn mức. Bản dịch đã lưu vẫn dùng được; thử lại sau hoặc cấu hình Microsoft Translator.');
        }
        const value = data.responseData?.translatedText;
        if (Number(data.responseStatus) !== 200 || typeof value !== 'string' || !value.trim() || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR|PLEASE SELECT TWO DISTINCT LANGUAGES/i.test(value)) throw new Error('Dịch vụ chưa trả được nghĩa câu này. Hãy thử lại sau.');
        const { decodeEntities } = await import('../shared/core.mjs');
        translated.push(decodeEntities(value));
      }
      translation = translated.join(' '); source = 'MyMemory';
    }
    const item = { text, translation, source, at: Date.now() };
    const entries = { ...cache.entries, [key]: item };
    if (Object.keys(entries).length > 30000) delete entries[Object.keys(entries)[0]];
    const next = { version: 1, entries };
    await persist(next); loaded = Promise.resolve(next);
    return item;
  }
  async function translate(input) {
    if (typeof input !== 'string' || !input.trim() || input.length > 10000 || !/[가-힣]/u.test(input)) throw new Error('Câu cần dịch không hợp lệ.');
    const text = input.normalize('NFC').trim(), key = keyFor(text);
    const cache = await load();
    if (cache.entries[key]?.text === text) return cache.entries[key];
    if (inflight.has(key)) return inflight.get(key);
    if (pending >= 30) throw new Error('Đang dịch nhiều câu. Chờ một chút rồi bấm Thử dịch lại.');
    pending++;
    const work = queue.catch(() => {}).then(() => perform(text)).finally(() => { inflight.delete(key); pending--; });
    inflight.set(key, work); queue = work;
    return work;
  }
  return { translate, snapshot: async () => { await queue.catch(() => {}); return load(); } };
}
module.exports = { createTranslations, splitText, validateCache };
