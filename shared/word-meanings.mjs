import { normalize } from './core.mjs';

export function localWordMeanings(input, catalog) {
  const word = normalize(input);
  const forms = [{ word, reason: '' }];
  const add = (candidate, reason) => { if (candidate && !forms.some(form => form.word === candidate)) forms.push({ word: candidate, reason }); };
  const particles = ['에서는', '으로는', '에게는', '에서도', '에서', '에게', '하고', '까지', '부터', '처럼', '보다', '으로', '이라도', '이라서', '은', '는', '이', '가', '을', '를', '에', '도', '만', '와', '과', '의', '로'];
  for (const suffix of particles) if (word.endsWith(suffix) && word.length > suffix.length) add(word.slice(0, -suffix.length), 'Có thể đã gắn trợ từ');
  const endings = ['습니다', '습니까', '었어요', '았어요', '어요', '아요', '고', '지만', '네요', '어요', '어서', '아서', '었다', '았다'];
  for (const suffix of endings) if (word.endsWith(suffix) && word.length > suffix.length) add(word.slice(0, -suffix.length) + '다', 'Gợi ý dạng từ điển');
  const ha = word.match(/^(.*)(?:해요|했어요|합니다|했습니다|해서|하고|해|했다|한다|하는|할)$/u);
  if (ha) add(ha[1] + '하다', 'Gợi ý dạng từ điển');
  const polite = word.match(/^(.*)(?:으세요|으니까|으면서)$/u);
  if (polite?.[1]) add(polite[1] + '다', 'Gợi ý dạng từ điển');
  const irregular = { 들어요: '듣다', 들었어요: '듣다', 걸어요: '걷다', 걸었어요: '걷다', 몰라요: '모르다', 알아요: '알다', 봐요: '보다', 봤어요: '보다', 와요: '오다', 왔어요: '오다', 마셔요: '마시다', 마셨어요: '마시다', 주세요: '주다', 줘요: '주다' };
  if (irregular[word]) add(irregular[word], 'Gợi ý dạng từ điển');
  const results = [];
  for (const form of forms) {
    const entry = catalog.entries.find(entry => normalize(entry.word) === form.word);
    if (!entry) continue;
    for (const sense of entry.senses) {
      if (results.some(result => result.headword === entry.word && result.meaning === sense.meaning)) continue;
      results.push({ headword: entry.word, meaning: sense.meaning, definition: sense.definition, reason: form.reason, note: `NIKL · CC BY-SA 2.0 KR · ${sense.sourceUrl || entry.sourceUrl}`, sourceId: sense.sourceId || entry.id });
    }
    // Prefer exact entries over speculative suffix stripping.
    if (!form.reason) break;
  }
  return results.slice(0, 12);
}
