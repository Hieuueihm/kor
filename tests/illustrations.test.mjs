import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { illustrationForWord, validateIllustration } from '../shared/illustrations.mjs';
import { initialState, validateState } from '../shared/core.mjs';
const catalog = JSON.parse(await readFile(new URL('../data/illustrations.json', import.meta.url)));
test('offline illustrations are shipped, attributed, and disambiguate saved meanings', async () => {
  assert.ok(catalog.concepts.length >= 200);
  assert.equal(catalog.license, 'CC BY-SA 4.0');
  for (const id of new Set(catalog.concepts.map(item => item.id))) await access(new URL(`../assets/flashcards/${id}.svg`, import.meta.url));
  const image = word => illustrationForWord(word, catalog.concepts);
  assert.equal(image({ word: '밥', meaning: 'cơm' }).id, '1F35A');
  assert.equal(image({ word: '사과', meaning: 'quả táo' }).id, '1F34E');
  assert.notEqual(image({ word: '눈', meaning: 'mắt' }).id, image({ word: '눈', meaning: 'tuyết' }).id);
  assert.notEqual(image({ word: '차', meaning: 'trà' }).id, image({ word: '차', meaning: 'xe hơi' }).id);
  assert.equal(image({ word: '사과', meaning: 'lời xin lỗi' }), null, 'do not show an apple for the apology homonym');
  assert.equal(image({ word: '공부해요', meaning: 'học, học tập, học hành' }).id, '1F4DA');
});
test('personal pictures are portable state; unsafe images/URLs are rejected', () => {
  const state = initialState();
  const word = { id: 'one', word: '밥', meaning: 'cơm', level: 0, due: 10 };
  for (const illustration of [{ kind: 'builtin', id: '1F35A', alt: 'cơm' }, { kind: 'custom', dataUrl: 'data:image/png;base64,aGVsbG8=', alt: 'Ảnh riêng' }, { kind: 'hidden' }]) {
    state.words = [{ ...word, illustration }];
    assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))).words[0].illustration, illustration);
  }
  for (const image of [{ kind: 'builtin', id: '../secret', alt: '' }, { kind: 'custom', dataUrl: 'https://example.com/track.png', alt: '' }, { kind: 'custom', dataUrl: 'data:image/svg+xml;base64,PHN2Zz4=', alt: '' }, { kind: 'custom', dataUrl: 'data:image/png;base64,' + 'x'.repeat(1_500_000), alt: '' }]) assert.throws(() => validateIllustration(image));
});
