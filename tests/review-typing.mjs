import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { initialState, DAY } from '../shared/core.mjs';
import { stubExampleTranslations } from './stub-example-translations.mjs';
const folder = await mkdtemp(path.join(tmpdir(), 'haru-typing-'));
const state = initialState();
state.words = [
  { id: 'rice', word: '밥', meaning: 'cơm', context: '밥을 먹어요.', contextTranslation: 'Tôi ăn cơm.', level: 2, due: 1 },
  { id: 'water', word: '물', meaning: 'nước', level: 4, due: 1 },
  { id: 'coffee', word: '커피', meaning: 'cà phê', level: 0, due: 1 },
];
await writeFile(path.join(folder,'learning.json'), JSON.stringify(state));
const env = { ...process.env, HARU_TEST_DATA: folder }; delete env.ELECTRON_RUN_AS_NODE;
let app;
async function launch() {
  app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath, args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
  await stubExampleTranslations(app);
  const page = await app.firstWindow();
  await page.getByRole('button', { name: 'Ôn tập flashcard', exact: true }).click();
  return page;
}
try {
  let page = await launch();
  await page.getByRole('button', { name: 'Việt → Hàn', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'Đáp án tiếng Hàn', exact: true });
  await expect(page.locator('.cloze-card h2')).toHaveText('cơm');
  await expect(page.locator('.review-container')).not.toContainText('밥');
  await expect(page.getByRole('button', { name: 'Nghe phát âm', exact: true })).toHaveCount(0);
  await input.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Nhập từ tiếng Hàn');
  expect((await page.evaluate(() => window.haru.load())).words[0].level).toBe(2);
  await page.getByRole('button', { name: 'Gợi ý chữ đầu', exact: true }).click();
  await expect(page.locator('.review-letter-hint')).toHaveText('Gợi ý phụ âm đầu ㅂ');
  await expect(page.locator('.review-container')).not.toContainText('밥');
  await expect(input).toHaveValue('');
  expect((await page.evaluate(() => window.haru.load())).words[0]).toEqual(state.words[0]);
  await page.getByRole('button', { name: 'Lật thẻ', exact: true }).click();
  await page.getByRole('button', { name: 'Việt → Hàn', exact: true }).click();
  await expect(page.locator('.review-letter-hint')).toHaveCount(0);
  await input.fill('  밥.  ');
  await input.press('Enter');
  await expect(page.locator('.answer-feedback')).toContainText('Chính xác');
  await expect(page.locator('.review-container')).toContainText('밥을 먹어요.');
  await expect.poll(async () => (await page.evaluate(() => window.haru.load())).words[0].level).toBe(3);
  const first = (await page.evaluate(() => window.haru.load())).words[0];
  expect(first.due - first.reviewedAt).toBe(7 * DAY);
  const nextButton = page.getByRole('button', { name: /Từ tiếp theo/ });
  await expect(nextButton).toBeFocused();
  await nextButton.dispatchEvent('keydown', { key: 'Enter', repeat: true, bubbles: true });
  await expect(page.locator('.cloze-card h2')).toHaveText('cơm');
  await page.keyboard.press('Enter');
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(page.locator('.review-letter-hint')).toHaveCount(0);
  await expect(page.locator('.cloze-card h2')).toHaveText('nước');
  await input.fill('밥');
  await page.getByRole('button', { name: 'Kiểm tra từ', exact: true }).click();
  await expect(page.locator('.answer-feedback')).toContainText('Chưa đúng');
  await expect(page.locator('.answer-feedback')).toContainText('물');
  await expect.poll(async () => (await page.evaluate(() => window.haru.load())).words[1].level).toBe(0);
  const wrong = (await page.evaluate(() => window.haru.load())).words[1];
  expect(wrong.due - wrong.reviewedAt).toBe(10 * 60000);
  await expect(nextButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.cloze-card h2')).toHaveText('cà phê');
  await expect(input).toBeFocused();
  await page.getByRole('button', { name: 'Gợi ý chữ đầu', exact: true }).click();
  await expect(page.locator('.review-letter-hint')).toHaveText('Gợi ý chữ đầu 커…');
  await expect(page.locator('.review-container')).not.toContainText('커피');
  await expect(page.getByRole('button', { name: 'Gợi ý chữ đầu', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Xem đáp án', exact: true }).click();
  await expect(page.locator('.answer-feedback')).toContainText('커피');
  await expect(nextButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.review-korean-answer')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Hôm nay bạn đã làm rất tốt.' })).toBeVisible();
  await expect(page.getByText('Đã lưu trên máy', { exact: true })).toBeVisible();
  await app.close(); app = null;
  page = await launch();
  await expect(page.getByRole('button', { name: 'Việt → Hàn', exact: true })).toHaveAttribute('aria-pressed','true');
  expect((await page.evaluate(() => window.haru.load())).preferences.reviewMode).toBe('typing');
  console.log('PASS: Enter advances after correct, wrong and revealed answers; next input focus, final card, repeat guard, hint and SRS persistence.');
} finally { if (app) await app.close(); }
