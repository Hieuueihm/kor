import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
const profile = await mkdtemp(path.join(tmpdir(), 'haru-drive-ui-'));
const drive = await mkdtemp(path.join(tmpdir(), 'haru-drive-target-'));
const env = { ...process.env, HARU_TEST_DATA: profile };
delete env.ELECTRON_RUN_AS_NODE;
const app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath,
  args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
try {
  const page = await app.firstWindow();
  await page.getByRole('button', { name: 'Cài đặt', exact: true }).click();
  await app.evaluate(({ dialog }, folder) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [folder] }); }, drive);
  await page.getByRole('button', { name: 'Chọn thư mục Google Drive', exact: true }).click();
  const panel = page.locator('.drive-sync');
  await expect(panel.getByRole('status')).toContainText('Đã ghi vào thư mục Drive', { timeout: 10000 });
  const status = await page.evaluate(() => window.haru.driveStatus());
  const file = path.join(status.folder, 'HaruData', 'learning.json');
  const state = await page.evaluate(() => window.haru.load());
  state.words.push({ id: 'test', word: '밥', meaning: 'cơm', level: 2, due: Date.now() });
  state.reviewDecks = [{ id: 'food', name: 'Đồ ăn', wordIds: ['test'] }];
  await page.evaluate(value => window.haru.save(value), state);
  await expect.poll(async () => JSON.parse(await readFile(file, 'utf8')).reviewDecks).toEqual(state.reviewDecks);
  await app.evaluate(({ dialog }, file) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] }); }, file);
  await page.getByRole('button', { name: 'Khôi phục dữ liệu từ Drive', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng', exact: true }).click();
  await page.getByRole('button', { name: 'Ngừng đồng bộ', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Chọn thư mục Google Drive', exact: true })).toBeVisible();
  expect((await page.evaluate(() => window.haru.driveStatus())).folder).toBe('');
  console.log('PASS: choose sync folder, auto-write words and decks without export, preview cloud restore, disconnect.');
} finally { await app.close(); }
