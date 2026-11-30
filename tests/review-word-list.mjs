import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DAY, initialState } from '../shared/core.mjs';

const folder = await mkdtemp(path.join(tmpdir(), 'haru-review-list-'));
const state = initialState();
const now = Date.now();
const common = { createdAt: now, due: now - DAY, level: 3, context: '', note: 'Ghi chú kiểm thử' };
const first = { ...common, id: 'drink', word: '음주', meaning: 'uống rượu',
  reviewStats: { total: 4, failures: 2, correctStreak: 1, lastAt: now, lastCorrect: true } };
state.words = [first,
  { ...common, id: 'water', word: '물', meaning: 'nước', level: 6 },
  { ...common, id: 'rice', word: '밥', meaning: 'cơm', level: 4 },
  { ...common, id: 'school', word: '학교', meaning: 'trường học', due: now + DAY, level: 5 },
];
await writeFile(path.join(folder, 'learning.json'), JSON.stringify(state));
const env = { ...process.env, HARU_TEST_DATA: folder };
delete env.ELECTRON_RUN_AS_NODE;
let app;
async function launch() {
  app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath,
    args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
  const page = await app.firstWindow();
  await page.getByRole('button', { name: 'Ôn tập flashcard', exact: true }).click();
  return page;
}
const getSaved = page => page.evaluate(() => window.haru.load());

try {
  let page = await launch();
  await expect(page.locator('.flashcard h2')).toHaveText('음주');
  await page.getByRole('button', { name: 'Danh sách từ', exact: true }).click();
  const list = page.getByRole('region', { name: 'Danh sách từ ôn tập' });
  await expect(list.getByRole('button', { name: 'Đang ôn (4)' })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: '학교' })).toContainText('Ôn ngày');
  const search = list.getByRole('textbox', { name: 'Tìm từ trong danh sách ôn tập' });
  const selectAll = list.getByRole('checkbox', { name: 'Chọn tất cả từ đang hiển thị', exact: true });
  const sort = list.getByRole('combobox', { name: 'Sắp xếp', exact: true });
  const listedWords = list.getByRole('listitem').locator('strong[lang="ko"]');
  await expect(listedWords).toHaveText(['물', '학교', '밥', '음주']);
  await expect(list.getByRole('button', { name: 'Bỏ ôn từ đã chọn', exact: true })).toBeDisabled();
  await list.getByRole('checkbox', { name: 'Chọn 음주', exact: true }).check();
  await sort.selectOption('saved');
  await expect(listedWords).toHaveText(['음주', '물', '밥', '학교']);
  await sort.selectOption('level');
  await expect(list.getByRole('checkbox', { name: 'Chọn 음주', exact: true })).toBeChecked();
  await expect(selectAll).toHaveJSProperty('indeterminate', true);
  await search.fill('nước');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await selectAll.check();
  await expect(list.getByRole('checkbox', { name: 'Chọn 물', exact: true })).toBeChecked();
  await expect(list).toContainText('1 từ đã chọn nằm ngoài danh sách đang hiển thị.');
  await list.getByRole('button', { name: 'Bỏ ôn 2 từ đã chọn', exact: true }).click();
  await expect(list.getByRole('listitem')).toHaveCount(0);
  await expect(page.locator('.review-summary')).toContainText('1 từ đến hạn');
  await page.getByRole('button', { name: 'Quay lại ôn thẻ' }).click();
  await expect(page.locator('.flashcard h2')).toHaveText('밥');
  await page.getByRole('button', { name: 'Từ hay sai', exact: true }).click();
  await expect(page.getByRole('heading', { name: '0 từ cần luyện thêm' })).toBeVisible();
  await page.getByRole('button', { name: 'Sổ từ vựng', exact: true }).click();
  const row = page.locator('.word-table-row').filter({ hasText: '음주' });
  await expect(row).toContainText('Đã bỏ ôn');
  await expect(row).toContainText('uống rượu');
  await expect.poll(async () => (await getSaved(page)).words[0]).toEqual({ ...first, reviewPaused: true });
  expect((await getSaved(page)).words.slice(1)).toEqual([
    { ...state.words[1], reviewPaused: true }, ...state.words.slice(2),
  ]);
  await app.close();

  page = await launch();
  await expect(page.locator('.flashcard h2')).toHaveText('밥');
  await page.getByRole('button', { name: 'Danh sách từ', exact: true }).click();
  await listFor(page).getByRole('button', { name: 'Đã bỏ ôn (2)' }).click();
  await expect(listFor(page).getByRole('group', { name: 'Lọc theo hạn ôn' })).toHaveCount(0);
  await listFor(page).getByRole('checkbox', { name: 'Chọn tất cả từ đang hiển thị' }).check();
  await listFor(page).getByRole('button', { name: 'Ôn lại 2 từ đã chọn', exact: true }).click();
  await expect(page.locator('.review-summary')).toContainText('3 từ đến hạn');
  await expect.poll(async () => (await getSaved(page)).words[0]).toEqual({ ...first, reviewPaused: false });

  const activeList = listFor(page);
  const filters = activeList.getByRole('group', { name: 'Lọc theo hạn ôn' });
  const levelFilter = activeList.getByRole('combobox', { name: 'Mức ghi nhớ', exact: true });
  const activeSearch = activeList.getByRole('textbox', { name: 'Tìm từ trong danh sách ôn tập' });
  const selectVisible = activeList.getByRole('checkbox', { name: 'Chọn tất cả từ đang hiển thị' });
  await activeList.getByRole('button', { name: 'Đang ôn (4)' }).click();
  await filters.getByRole('button', { name: 'Đến hạn (3)', exact: true }).click();
  await expect(activeList.getByRole('listitem')).toHaveCount(3);
  await expect(activeList.getByRole('checkbox', { name: 'Chọn 학교', exact: true })).toHaveCount(0);
  await selectVisible.check();
  await levelFilter.selectOption('high');
  await expect(activeList.getByRole('button', { name: 'Bỏ ôn từ đã chọn', exact: true })).toBeDisabled();
  await expect(activeList.getByRole('listitem')).toHaveCount(2);
  await expect(activeList.getByRole('listitem').locator('strong[lang="ko"]')).toHaveText(['물', '밥']);
  await expect(activeList.getByRole('checkbox', { name: 'Chọn 음주', exact: true })).toHaveCount(0);
  await activeSearch.fill('cơm');
  await expect(activeList.getByRole('listitem')).toHaveCount(1);
  await expect(activeList.getByRole('listitem')).toContainText('Mức 4/6');
  await activeSearch.clear();
  await levelFilter.selectOption('6');
  await expect(activeList.getByRole('listitem')).toHaveCount(1);
  await expect(activeList.getByRole('listitem')).toContainText('물');
  await levelFilter.selectOption('high');
  await selectVisible.check();
  await filters.getByRole('button', { name: 'Chưa đến hạn (1)', exact: true }).click();
  await expect(activeList.getByRole('button', { name: 'Bỏ ôn từ đã chọn', exact: true })).toBeDisabled();
  await expect(activeList.getByRole('listitem')).toHaveCount(1);
  await expect(activeList.getByRole('listitem')).toContainText('학교');
  await selectVisible.check();
  await activeList.getByRole('button', { name: 'Bỏ ôn 1 từ đã chọn', exact: true }).click();
  await expect(filters.getByRole('button', { name: 'Chưa đến hạn (0)', exact: true })).toBeVisible();
  await expect(page.locator('.review-summary')).toContainText('3 từ đến hạn');
  await filters.getByRole('button', { name: 'Đến hạn (3)', exact: true }).click();
  await selectVisible.check();
  await activeList.getByRole('button', { name: 'Bỏ ôn 2 từ đã chọn', exact: true }).click();
  await expect(page.locator('.review-summary')).toContainText('1 từ đến hạn');
  await expect.poll(async () => (await getSaved(page)).words.filter(word => !word.reviewPaused).map(word => word.id)).toEqual(['drink']);
  await levelFilter.selectOption('all');
  await selectVisible.check();
  await activeList.getByRole('button', { name: 'Bỏ ôn 1 từ đã chọn', exact: true }).click();
  await page.getByRole('button', { name: 'Quay lại ôn thẻ' }).click();
  await expect(page.getByRole('heading', { name: 'Không có từ nào trong lịch ôn' })).toBeVisible();
  console.log('PASS: sort by descending level without losing selection; combine filters; bulk pause/resume and preserve SRS after restart.');
} finally {
  if (app) await app.close();
}

function listFor(page) {
  return page.getByRole('region', { name: 'Danh sách từ ôn tập' });
}
