import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import JSZip from 'jszip';
import { initialState } from '../shared/core.mjs';
import { stubExampleTranslations } from './stub-example-translations.mjs';
const directory = await mkdtemp(path.join(tmpdir(), 'haru-inline-examples-'));
const state = initialState(), base = { level: 0, due: Date.now() - 1000 };
state.words = [
  { ...base, id: 'rice', word: '밥', meaning: 'cơm', context: '밥을 먹어요.' },
  { ...base, id: 'apple', word: '사과', meaning: 'táo', context: '사과를 먹어요.' },
  { ...base, id: 'school', word: '학교', meaning: 'trường học', context: '학교에 가요.' },
  { ...base, id: 'coffee', word: '커피', meaning: 'cà phê', context: '커피를 마셔요.' },
  { ...base, id: 'book', word: '책', meaning: 'sách', context: '책을 읽어요.', contextTranslation: 'Tôi đang đọc sách, bản dịch của tôi.' },
  { ...base, id: 'eat', word: '먹다', meaning: 'ăn', context: '사과가 있어요.', contextTranslation: 'Tôi có táo.', examples: [{ text: '밥을 먹어요.' }] }
];
await writeFile(path.join(directory, 'learning.json'), JSON.stringify(state));
let app;
async function launch(root) {
  const env = { ...process.env, HARU_TEST_DATA: root }; delete env.ELECTRON_RUN_AS_NODE;
  app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath, args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
  await stubExampleTranslations(app);
  const page = await app.firstWindow(); page.setDefaultTimeout(12000);
  await expect(page.getByRole('heading', { name: 'Học cùng video' })).toBeVisible();
  return page;
}
try {
  let page = await launch(directory); const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.getByRole('button', { name: 'Ôn tập flashcard', exact: true }).click();
  await expect(page.locator('.example-translation')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Tra nghĩa 밥을', exact: true })).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('bản nháp');
  await page.getByRole('button', { name: 'Tra nghĩa 먹어요', exact: true }).hover();
  let popup = page.getByRole('dialog', { name: 'Nghĩa của 먹어요', exact: true });
  await expect(popup).toBeVisible(); await expect(popup).toContainText('먹다'); await expect(popup).toContainText('ăn');
  expect(await app.evaluate(() => global.__exampleRequests.length)).toBe(0);
  await expect(page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true })).toHaveValue('bản nháp');
  await popup.getByRole('button', { name: 'Đóng nghĩa nhanh' }).click();
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('밥을');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(page.locator('.example-translation')).toContainText('Tôi ăn cơm.');
  await expect.poll(() => page.evaluate(async () => (await window.haru.load()).words[0].contextTranslation)).toBe('Tôi ăn cơm.');
  await page.locator('.review-sentence').getByRole('button', { name: 'Tra nghĩa 밥을', exact: true }).click();
  popup = page.getByRole('dialog', { name: 'Nghĩa của 밥을', exact: true });
  await expect(popup).toContainText('cơm');
  await mkdir('test-results', { recursive: true }); await page.screenshot({ path: 'test-results/haru-review-inline-meaning.png', fullPage: false });
  await page.keyboard.press('Escape'); await expect(popup).toHaveCount(0);
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await expect(page.locator('.example-translation')).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('틀림');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(page.locator('.example-translation')).toContainText('Tôi ăn táo.');
  await expect(page.locator('.review-illustration')).toHaveCount(0);
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await page.getByRole('button', { name: 'Xem đáp án', exact: true }).click();
  await expect(page.locator('.example-translation')).toContainText('Tôi đến trường.');
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await app.evaluate(() => { global.__failExamples = true; });
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('틀림');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(page.getByRole('button', { name: 'Thử dịch lại', exact: true })).toBeVisible();
  await app.evaluate(() => { global.__failExamples = false; });
  await page.getByRole('button', { name: 'Thử dịch lại', exact: true }).click();
  await expect(page.locator('.example-translation')).toContainText('Tôi uống cà phê.');
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await expect(page.locator('.example-translation')).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('책을');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(page.locator('.example-translation')).toContainText('Tôi đang đọc sách, bản dịch của tôi.');
  expect(await app.evaluate(() => global.__exampleRequests.includes('책을 읽어요.'))).toBe(false);
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('먹어요');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(page.locator('.example-translation')).toContainText('Tôi ăn cơm.');
  await expect(page.locator('.example-translation')).not.toContainText('Tôi có táo.');
  await page.getByRole('button', { name: 'Sổ từ vựng', exact: true }).click();
  const rice = page.locator('.word-table-row').filter({ has: page.locator('.word-with-audio strong', { hasText: /^밥$/ }) });
  await expect(rice.locator('.example-translation')).toContainText('Tôi ăn cơm.');
  await rice.getByRole('button', { name: 'Tra nghĩa 먹어요', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Nghĩa của 먹어요', exact: true })).toContainText('ăn');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.getByRole('dialog', { name: 'Nghĩa của 먹어요', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Từ vựng chủ đề', exact: true }).click();
  await page.getByRole('textbox', { name: 'Tìm chủ đề từ vựng' }).fill('밥');
  const topicRice = page.locator('.catalog-entry').filter({ has: page.getByRole('button', { name: '밥', exact: true }) });
  await topicRice.locator('.example-translation').scrollIntoViewIfNeeded();
  await expect(topicRice.locator('.example-translation')).toContainText('Nghĩa tiếng Việt của câu kiểm thử.');
  const topicSentence = await topicRice.locator('.catalog-example p').innerText();
  const firstToken = topicRice.locator('.catalog-example .inline-korean-word').first();
  await firstToken.hover(); await expect(page.locator('.inline-word-popover')).toBeVisible();
  await page.screenshot({ path: 'test-results/haru-topic-inline-meaning.png', fullPage: false });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Cài đặt', exact: true }).click();
  const archivePath = path.join(directory, 'transfer.zip');
  await app.evaluate(({ dialog }, file) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: file }); }, archivePath);
  await page.getByRole('button', { name: 'Xuất gói chuyển máy (.zip)', exact: true }).click();
  await expect(page.getByText('Đã xuất gói chuyển máy gồm bộ từ, ví dụ và tiến độ học.', { exact: true })).toBeVisible();
  const zip = await JSZip.loadAsync(await readFile(archivePath));
  const archived = JSON.parse(await zip.file('HaruData/learning.json').async('string'));
  expect(archived.words.find(word => word.id === 'rice').level).toBe(1);
  expect(archived.words.find(word => word.id === 'apple').level).toBe(0);
  expect(archived.words[0].contextTranslation).toBe('Tôi ăn cơm.');
  expect(await zip.file('HaruData/example-translations.json').async('string')).toContain(topicSentence);
  const second = path.join(directory, 'second-machine'); await mkdir(second);
  for (const name of ['learning.json', 'example-translations.json', 'vocabulary.json']) await writeFile(path.join(second, name), await zip.file(`HaruData/${name}`).async('nodebuffer'));
  expect(errors).toEqual([]); await app.close(); app = null;
  page = await launch(second); await app.evaluate(() => { global.__failExamples = true; });
  const cached = await page.evaluate(text => window.haru.translateExample(text), topicSentence);
  expect(cached.translation).toBe('Nghĩa tiếng Việt của câu kiểm thử.');
  expect(await app.evaluate(() => global.__exampleRequests.length)).toBe(0);
  await page.getByRole('button', { name: 'Sổ từ vựng', exact: true }).click();
  await expect(page.locator('.word-table-row').filter({ has: page.locator('.word-with-audio strong', { hasText: /^밥$/ }) }).locator('.example-translation')).toContainText('Tôi ăn cơm.');
  console.log('PASS: hover/click lookup preserves drafts and masks targets; Vietnamese sentences appear after correct/wrong/reveal, not before; saved translations and alternate example alignment; network error retry; vocabulary/topic inline lookup; transfer restores cached sentence meanings offline without changing SRS.');
} catch (error) { if (app) await (await app.firstWindow()).screenshot({ path: 'test-results/haru-example-interactions-failure.png', fullPage: false }); throw error; }
finally { if (app) await app.close(); }
