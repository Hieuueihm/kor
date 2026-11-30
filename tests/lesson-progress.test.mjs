import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialState, validateState } from '../shared/core.mjs';
import { sentenceProgress, updateSentence, sentenceKey, sentencePauseAt } from '../shared/lesson-progress.mjs';
import { localWordMeanings } from '../shared/word-meanings.mjs';

test('answers/outcomes persist separately by cue, lesson, and difficulty with explicit retry', () => {
  let state = initialState();
  state = updateSentence(state, 'demo', 0, 'normal', { answers: { 0: '안녕하세요' }, result: { correct: true } });
  state = updateSentence(state, 'demo', 1, 'normal', { answers: { 3: 'draft' } });
  assert.equal(sentenceProgress(state, state.lessons[0], 0, 'normal').result.correct, true);
  assert.equal(sentenceProgress(state, state.lessons[0], 1, 'normal').answers[3], 'draft');
  assert.equal(sentenceProgress(state, state.lessons[0], 0, 'hard').result, null);
  state.attempts.push({ lessonId: 'demo', index: 0, correct: true, at: Date.now() });
  state = updateSentence(state, 'demo', 0, 'normal', { answers: {}, result: null });
  assert.equal(sentenceProgress(state, state.lessons[0], 0, 'normal').result, null, 'retry overrides older completed attempts');
  const restored = validateState(JSON.parse(JSON.stringify(state)));
  assert.equal(sentenceProgress(restored, restored.lessons[0], 1, 'normal').answers[3], 'draft');
  const wrong = structuredClone(state); wrong.sentenceProgress[sentenceKey('demo', 0, 'normal')].answers = { 0: 42 };
  assert.throws(() => validateState(wrong));
});
test('older successful and revealed attempts reopen as visible, without completing hard mode', () => {
  const state = initialState();
  state.attempts = [{ lessonId: 'demo', index: 0, correct: true, at: 10 }, { lessonId: 'demo', index: 1, correct: false, revealed: true, at: 20 }];
  assert.equal(sentenceProgress(state, state.lessons[0], 0, 'normal').result.correct, true);
  assert.equal(sentenceProgress(state, state.lessons[0], 1, 'normal').result.revealed, true);
  assert.equal(sentenceProgress(state, state.lessons[0], 0, 'hard').result, null);
});
test('pause command has lead time and respects overlaps and very short cues', () => {
  assert.equal(sentencePauseAt([{ offset: 5, duration: 4 }, { offset: 8, duration: 2 }], 0), 7.8);
  assert.equal(sentencePauseAt([{ offset: 2, duration: .12 }], 0), 2.09);
});
test('offline vocabulary lookup matches exact words, particles and common inflections and leaves saved spelling unchanged', async () => {
  const catalog = JSON.parse(await readFile(new URL('../data/vocabulary.json', import.meta.url)));
  assert.ok(localWordMeanings('학교', catalog).some(item => /trường/i.test(item.meaning)));
  assert.ok(localWordMeanings('학교에서', catalog).some(item => item.headword === '학교'));
  assert.ok(localWordMeanings('공부해요', catalog).some(item => item.headword === '공부하다'));
  assert.ok(localWordMeanings('들어요', catalog).some(item => item.headword === '듣다' && /nghe/i.test(item.meaning)));
  assert.deepEqual(localWordMeanings('없는단어테스트', catalog), []);
});
