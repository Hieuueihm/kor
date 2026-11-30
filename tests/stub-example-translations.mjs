export async function stubExampleTranslations(app) {
  await app.evaluate(() => {
    const original = global.fetch;
    global.__exampleRequests = [];
    global.__failExamples = false;
    global.fetch = async (input, init) => {
      const url = new URL(typeof input === 'string' ? input : input.url || input.href);
      if (url.hostname !== 'api.mymemory.translated.net') return original(input, init);
      const text = url.searchParams.get('q'); global.__exampleRequests.push(text);
      if (global.__failExamples) throw new Error('offline test');
      const meanings = { '밥을 먹어요.': 'Tôi ăn cơm.', '사과를 먹어요.': 'Tôi ăn táo.', '학교에 가요.': 'Tôi đến trường.', '커피를 마셔요.': 'Tôi uống cà phê.', '밥이 맛있어요.': 'Cơm ngon.', '저는 매일 공부해요.': 'Tôi học mỗi ngày.' };
      return new Response(JSON.stringify({ responseStatus: 200, quotaFinished: false, responseData: { translatedText: meanings[text] || 'Nghĩa tiếng Việt của câu kiểm thử.' } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };
  });
}
