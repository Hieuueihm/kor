import { stubExampleTranslations } from './stub-example-translations.mjs';
import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import JSZip from 'jszip';
import { initialState } from '../shared/core.mjs';
const directory = await mkdtemp(path.join(tmpdir(), 'haru-review-images-'));
const state = initialState();
const base = { due: Date.now() - 1000, level: 0 };
state.words = [
  { ...base, id: 'rice', word: '밥', meaning: 'cơm', context: '밥을 먹어요.', contextTranslation: 'Tôi ăn cơm.' },
  { ...base, id: 'apple', word: '사과', meaning: 'táo', context: '사과를 먹어요.', illustration: { kind: 'builtin', id: '1F34E', alt: 'táo' } },
  { ...base, id: 'coffee', word: '커피', meaning: 'cà phê', context: '커피를 마셔요.' },
  { ...base, id: 'school', word: '학교', meaning: 'trường học', context: '학교에 가요.' },
  { ...base, id: 'idea', word: '관념', meaning: 'quan niệm', context: '' }
];
await writeFile(path.join(directory, 'learning.json'), JSON.stringify(state));
let app;
const launch = async folder => {
  const env = { ...process.env, HARU_TEST_DATA: folder }; delete env.ELECTRON_RUN_AS_NODE;
  app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath, args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
  await stubExampleTranslations(app);
  const page = await app.firstWindow(); page.setDefaultTimeout(12000);
  await expect(page.getByRole('heading', { name: 'Học cùng video' })).toBeVisible();
  await app.evaluate(({ session }) => session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (details, callback) => callback({ cancel: !details.url.startsWith('http://127.0.0.1:') })));
  return page;
};
try {
  let page = await launch(directory);
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.getByRole('button', { name: 'Ôn tập flashcard', exact: true }).click();
  const illustration = page.locator('.review-illustration');
  await expect(illustration).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('밥을');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(illustration.getByRole('img', { name: 'cơm', exact: true })).toBeVisible();
  await expect.poll(() => illustration.locator('.illustration-frame img').evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(illustration).toContainText('밥을 먹어요.');
  await expect.poll(() => page.evaluate(async () => (await window.haru.load()).words[0].illustration?.id)).toBe('1F35A');
  const due = (await page.evaluate(() => window.haru.load())).words[0].due;
  await mkdir('test-results', { recursive: true }); await illustration.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/haru-review-picture.png', fullPage: false });
  await illustration.getByRole('button', { name: 'Chọn hình', exact: true }).click();
  await illustration.getByRole('textbox', { name: 'Tìm hình minh họa' }).fill('xe buýt');
  await illustration.locator('.illustration-library').getByRole('button', { name: 'xe buýt', exact: true }).click();
  await expect(illustration.locator('.illustration-frame img')).toHaveAttribute('alt', 'xe buýt');
  await illustration.getByRole('button', { name: 'Dùng hình gợi ý', exact: true }).click();
  await expect(illustration.locator('.illustration-frame img')).toHaveAttribute('alt', 'cơm');
  await illustration.getByRole('button', { name: 'Ẩn hình này', exact: true }).click();
  await expect(illustration.locator('.illustration-frame')).toHaveCount(0);
  await illustration.getByRole('button', { name: 'Dùng hình gợi ý', exact: true }).click();
  // Import decodes and resizes locally; no file path or remote dependency is saved.
  await app.evaluate(({ dialog }, file) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] }); }, path.resolve('assets/haru.png'));
  await illustration.getByRole('button', { name: 'Ảnh từ máy', exact: true }).click();
  await expect(illustration.locator('.illustration-frame')).toHaveClass(/personal/);
  await expect.poll(() => page.evaluate(async () => (await window.haru.load()).words[0].illustration?.kind)).toBe('custom');
  const personal = (await page.evaluate(() => window.haru.load())).words[0];
  expect(personal.illustration.dataUrl).toMatch(/^data:image\/(png|jpeg);base64,/);
  expect(personal.illustration.dataUrl).not.toContain('D:'); expect(personal.due).toBe(due); expect(personal.level).toBe(1);
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await expect(illustration).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).fill('틀림');
  await page.getByRole('textbox', { name: 'Từ cần ôn 1', exact: true }).press('Enter');
  await expect(page.getByText('Đã lưu để ôn lại sau 10 phút.', { exact: true })).toBeVisible();
  await expect(illustration).toHaveCount(0);
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await page.getByRole('button', { name: 'Xem đáp án', exact: true }).click();
  await expect(illustration).toHaveCount(0);
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await page.getByRole('button', { name: 'Lật thẻ', exact: true }).click();
  await page.getByRole('button', { name: /BẠN CÒN NHỚ TỪ NÀY/ }).click();
  await expect(illustration).toHaveCount(0);
  await page.getByRole('button', { name: /Đã nhớ/ }).click();
  await expect(illustration.getByRole('img', { name: 'trường học', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Từ tiếp theo', exact: true }).click();
  await page.getByRole('button', { name: /BẠN CÒN NHỚ TỪ NÀY/ }).click();
  await page.getByRole('button', { name: /Đã nhớ/ }).click();
  await expect(illustration).toContainText('Chưa có hình khớp nghĩa');
  await expect(illustration.locator('img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Cài đặt', exact: true }).click();
  const archivePath = path.join(directory, 'images-transfer.zip');
  await app.evaluate(({ dialog }, file) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: file }); }, archivePath);
  await page.getByRole('button', { name: 'Xuất gói chuyển máy (.zip)', exact: true }).click();
  await expect(page.getByText('Đã xuất gói chuyển máy gồm bộ từ, ví dụ và tiến độ học.', { exact: true })).toBeVisible();
  const zip = await JSZip.loadAsync(await readFile(archivePath));
  const archived = JSON.parse(await zip.file('HaruData/learning.json').async('string'));
  expect(archived.words[0].illustration).toEqual(personal.illustration);
  const second = path.join(directory, 'second-machine'); await mkdir(second);
  const moved = { ...archived, words: [{ ...archived.words[0], due: Date.now() - 1000 }] };
  await writeFile(path.join(second, 'learning.json'), JSON.stringify(moved));
  await app.close(); app = null;
  page = await launch(second);
  await page.getByRole('button', { name: 'Ôn tập flashcard', exact: true }).click();
  await expect(page.locator('.review-illustration')).toHaveCount(0);
  await page.getByRole('button', { name: /BẠN CÒN NHỚ TỪ NÀY/ }).click();
  await expect(page.locator('.review-illustration')).toHaveCount(0);
  await page.getByRole('button', { name: /Đã nhớ/ }).click();
  await expect(page.locator('.illustration-frame img')).toHaveAttribute('src', personal.illustration.dataUrl);
  await expect.poll(() => page.locator('.illustration-frame img').evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
  expect(errors).toEqual([]);
  console.log('PASS: offline built-in pictures appear only after correct/remembered; absent before/flip/wrong/reveal; choose/hide/reset; real local image import; unchanged SRS; custom image survives transfer to isolated profile with network blocked.');
} catch (error) { if (app) await (await app.firstWindow()).screenshot({ path: 'test-results/haru-review-images-failure.png', fullPage: false }); throw error; }
finally { if (app) await app.close(); }
