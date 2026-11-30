import { exercise, normalize, segmentEnd } from './core.mjs';

export const sentenceKey = (lessonId, index, difficulty) => JSON.stringify([lessonId, index, difficulty]);
export function sentenceProgress(state, lesson, index, difficulty) {
  const text = lesson?.segments[index]?.text;
  if (!text) return { answers: {}, result: null };
  const record = state?.sentenceProgress?.[sentenceKey(lesson.id, index, difficulty)];
  if (record?.text === text) return { answers: record.answers, result: record.result || null };
  // Earlier releases stored outcomes, but not input text or difficulty.
  const prior = state?.attempts?.findLast(attempt => attempt.lessonId === lesson.id && attempt.index === index && (attempt.difficulty || 'normal') === difficulty);
  if (prior?.correct || prior?.revealed) return { answers: Object.fromEntries((exercise(text, difficulty)?.blanks || []).map(blank => [blank.index, normalize(blank.word)])), result: { correct: prior.correct, revealed: !!prior.revealed } };
  return { answers: {}, result: null };
}
export function updateSentence(state, lessonId, index, difficulty, patch) {
  const lesson = state.lessons.find(lesson => lesson.id === lessonId);
  if (!lesson?.segments[index]) return state;
  const current = sentenceProgress(state, lesson, index, difficulty);
  const next = typeof patch === 'function' ? patch(current) : patch;
  return { ...state, sentenceProgress: { ...state.sentenceProgress, [sentenceKey(lessonId, index, difficulty)]: { text: lesson.segments[index].text, ...current, ...next, at: Date.now() } } };
}
export function sentencePauseAt(segments, index) {
  const start = segments[index].offset, end = segmentEnd(segments, index);
  // Leave room for the iframe command to reach the player before the next cue.
  return end - Math.min(0.2, Math.max(0, end - start) / 4);
}
