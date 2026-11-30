import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import translations from '../electron/example-translations.cjs';

test('translation chunks preserve UTF-8 text and stay below the free API 500-byte limit', () => {
  const text = ('한국어를 공부해요. '.repeat(120) + '가'.repeat(200)).trim();
  const chunks = translations.splitText(text);
  assert.ok(chunks.every(chunk => Buffer.byteLength(chunk, 'utf8') <= 450));
  assert.equal(chunks.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
});
test('deduplicates requests, persists attribution, and serves cached translations after moving to a new profile offline', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'haru-examples-unit-'));
  let requests = 0;
  const write = (file, state) => writeFile(file, JSON.stringify(state));
  const service = translations.createTranslations({ root, write, fetcher: async url => {
    requests++; const parsed = new URL(url);
    assert.equal(parsed.hostname, 'api.mymemory.translated.net'); assert.equal(parsed.searchParams.get('langpair'), 'ko|vi');
    return { ok: true, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'Tôi ăn cơm &amp; rau.' } }) };
  } });
  const results = await Promise.all([service.translate('밥을 먹어요.'), service.translate('밥을 먹어요.')]);
  assert.equal(requests, 1); assert.equal(results[0].translation, 'Tôi ăn cơm & rau.'); assert.equal(results[0].source, 'MyMemory');
  const second = await mkdtemp(path.join(tmpdir(), 'haru-examples-moved-'));
  await writeFile(path.join(second, 'example-translations.json'), await readFile(path.join(root, 'example-translations.json')));
  const offline = translations.createTranslations({ root: second, write, fetcher: async () => { throw new Error('offline'); } });
  assert.deepEqual(await offline.translate('밥을 먹어요.'), results[0]);
  await assert.rejects(() => offline.translate('사과를 먹어요.'), /Chưa kết nối/);
  await assert.rejects(() => offline.translate({ text: 'invalid' }), /không hợp lệ/);
});
test('configured Microsoft is preferred; quota errors are not cached as sentence meanings', async () => {
  const write = (file, state) => writeFile(file, JSON.stringify(state));
  const root = await mkdtemp(path.join(tmpdir(), 'haru-examples-ms-'));
  const official = translations.createTranslations({ root, write, microsoft: async () => 'Tôi đến trường.', fetcher: async () => { throw new Error('unexpected free service'); } });
  assert.equal((await official.translate('학교에 가요.')).source, 'Microsoft Translator');
  const limited = translations.createTranslations({ root: await mkdtemp(path.join(tmpdir(), 'haru-examples-quota-')), write, fetcher: async () => ({ ok: true, json: async () => ({ responseStatus: 429, quotaFinished: true, responseData: { translatedText: 'MYMEMORY WARNING' } }) }) });
  await assert.rejects(() => limited.translate('학교에 가요.'), /hạn mức/);
  assert.equal(Object.keys((await limited.snapshot()).entries).length, 0);
  await assert.rejects(() => limited.translate('사과를 먹어요.'), /tạm giới hạn/);
});
