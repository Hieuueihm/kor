import { searchKey } from './topics.mjs';

export function illustrationForWord(word, concepts) {
  const meanings = String(word.meaning || '').split(/[,;()/]/u).map(text => searchKey(text).replace(/[.!…]+$/g, '').trim()).filter(Boolean);
  const spelling = String(word.word || '').normalize('NFC').trim();
  // Prefer the saved Vietnamese meaning so homonyms such as 눈 / 차 stay distinct.
  const exact = concepts.find(concept => concept.meanings.some(meaning => meanings.includes(searchKey(meaning))));
  if (exact) return { kind: 'builtin', id: exact.id, alt: exact.label };
  const matches = concepts.filter(concept => concept.words.includes(spelling));
  if (matches.length === 1 && !word.meaning?.trim()) return { kind: 'builtin', id: matches[0].id, alt: matches[0].label };
  return null;
}
export function validateIllustration(image) {
  if (image == null) return;
  if (!image || typeof image !== 'object' || !['builtin', 'custom', 'hidden'].includes(image.kind)) throw new Error('Hình minh họa không hợp lệ.');
  if (image.kind === 'hidden') return;
  if (typeof image.alt !== 'string' || image.alt.length > 2000) throw new Error('Mô tả hình không hợp lệ.');
  if (image.kind === 'builtin' && !/^[A-F0-9]+(?:-[A-F0-9]+)*$/.test(image.id || '')) throw new Error('Mã hình minh họa không hợp lệ.');
  if (image.kind === 'custom' && (typeof image.dataUrl !== 'string' || image.dataUrl.length > 1_400_000 || !/^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(image.dataUrl))) throw new Error('Ảnh riêng không đúng định dạng hoặc quá lớn.');
}
