export function referenceURL(provider, input) {
  if (!['naver', 'papago'].includes(provider) || typeof input !== 'string' || !input.trim() || input.length > 2000) throw new Error('Nhập từ cần tra, tối đa 2.000 ký tự.');
  const term = input.normalize('NFC').trim();
  return provider === 'naver' ? `https://korean.dict.naver.com/kovidict/#/search?query=${encodeURIComponent(term)}` : `https://papago.naver.com/?sk=ko&tk=vi&st=${encodeURIComponent(term)}`;
}
export function allowedReferenceURL(target) {
  try { const url = new URL(target); return url.protocol === 'https:' && (url.hostname === 'naver.com' || url.hostname.endsWith('.naver.com')); } catch { return false; }
}
export function referenceContext(value) {
  if (value == null) return {};
  if (typeof value !== 'object' || Array.isArray(value)) throw new Error('Ngữ cảnh của từ không hợp lệ.');
  const output = {};
  for (const [key, limit] of Object.entries({ lessonId: 200, lessonTitle: 1000, context: 10000, contextTranslation: 10000 })) {
    if (value[key] != null) { if (typeof value[key] !== 'string' || value[key].length > limit) throw new Error('Ngữ cảnh của từ quá dài.'); output[key] = value[key]; }
  }
  if (value.offset != null) { if (!Number.isFinite(value.offset) || value.offset < 0) throw new Error('Mốc câu không hợp lệ.'); output.offset = value.offset; }
  if (value.videoId != null) {
    if (!/^[\w-]{11}$/.test(value.videoId) || !Number.isFinite(value.duration) || value.duration <= 0 || !Number.isFinite(output.offset)) throw new Error('Mốc video của từ không hợp lệ.');
    output.videoId = value.videoId; output.duration = value.duration;
  }
  return output;
}
export function referenceSelection({ provider, word, meaning = '', url, context }) {
  if (!['naver', 'papago'].includes(provider) || typeof word !== 'string' || !/[가-힣]/u.test(word) || !word.trim() || word.length > 200) throw new Error('Nhập từ hoặc cụm từ tiếng Hàn muốn lưu, tối đa 200 ký tự.');
  if (typeof meaning !== 'string' || meaning.length > 500) throw new Error('Chọn nghĩa ngắn hơn 500 ký tự, hoặc nhập nghĩa trong biểu mẫu Haru.');
  if (!allowedReferenceURL(url)) throw new Error('Hãy mở một trang Naver/Papago trước khi lấy nghĩa.');
  return { provider, word: word.normalize('NFC').trim(), meaning: meaning.normalize('NFC').trim(), source: provider === 'naver' ? 'Naver Hàn–Việt' : 'Papago · Dịch máy Hàn–Việt', sourceUrl: url, context: referenceContext(context) };
}
