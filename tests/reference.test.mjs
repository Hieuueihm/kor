import test from 'node:test';
import assert from 'node:assert/strict';
import { referenceURL, allowedReferenceURL, referenceContext, referenceSelection } from '../shared/reference.mjs';
test('reference queries are encoded and only HTTPS Naver pages can provide saved text', () => {
  assert.equal(new URL(referenceURL('papago', '학교 & 친구')).searchParams.get('st'), '학교 & 친구');
  assert.ok(referenceURL('naver', '학교').includes(encodeURIComponent('학교')));
  for (const url of ['https://korean.dict.naver.com/kovidict/', 'https://papago.naver.com/', 'https://dict.naver.com/']) assert.equal(allowedReferenceURL(url), true);
  for (const url of ['http://papago.naver.com/', 'https://naver.com.evil.test/', 'file:///private', 'javascript:alert(1)']) assert.equal(allowedReferenceURL(url), false);
  assert.throws(() => referenceURL('other', '학교'));
});
test('selected meanings remain plain text and capture only valid learning context', () => {
  const context = { lessonId: 'lesson', lessonTitle: 'Video', context: '학교에 가요.', contextTranslation: 'Tôi đến trường.', videoId: 'WaBNd5Jh4fQ', offset: 12.5, duration: 3 };
  const value = referenceSelection({ provider: 'naver', word: '학교', meaning: '<script>không thực thi</script>', url: referenceURL('naver', '학교'), context });
  assert.equal(value.meaning, '<script>không thực thi</script>'); assert.equal(value.source, 'Naver Hàn–Việt'); assert.deepEqual(value.context, context);
  assert.throws(() => referenceSelection({ ...value, url: 'https://evil.test/' }));
  assert.throws(() => referenceSelection({ provider: 'papago', word: 'school', url: referenceURL('papago', 'school') }));
  assert.throws(() => referenceSelection({ provider: 'papago', word: '학교', meaning: 'x'.repeat(501), url: referenceURL('papago', '학교') }));
  assert.throws(() => referenceContext({ videoId: 'WaBNd5Jh4fQ', offset: -1, duration: 2 }));
  assert.deepEqual(referenceContext({ context: '예문', sourceUrl: 'https://untrusted.test', command: 'ignored' }), { context: '예문' });
});
