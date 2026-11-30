import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import JSZip from 'jszip';
import { DAY, initialState } from '../shared/core.mjs';
import { stubExampleTranslations } from './stub-example-translations.mjs';

const folder = await mkdtemp(path.join(tmpdir(), 'haru-review-decks-'));
const now = Date.now();
const initial = initialState();
initial.words = [
  { id: 'outside', word: '학교', meaning: 'trường học', level: 0, due: now - DAY },
  { id: 'rice', word: '밥', meaning: 'cơm', level: 2, due: now - DAY },
  { id: 'water', word: '물', meaning: 'nước', level: 3, due: now + DAY },
  { id: 'coffee', word: '커피', meaning: 'cà phê', level: 6, due: now - DAY, reviewPaused: true },
];
await writeFile(path.join(folder, 'learning.json'), JSON.stringify(initial));
const env = { ...process.env, HARU_TEST_DATA: folder };
delete env.ELECTRON_RUN_AS_NODE;

let app, page;
async function launch() {
  app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath,
    args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
  await stubExampleTranslations(app);
  page = await app.firstWindow();
  await expect(button('Ôn tập flashcard')).toBeVisible();
}
const button = name => page.getByRole('button', { name, exact: true });
const dialog = name => page.getByRole('dialog', { name, exact: true });
const list = () => page.getByRole('region', { name: 'Danh sách từ ôn tập' });
const deckSelect = () => page.getByRole('combobox', { name: 'Sổ từ', exact: true });
const load = () => page.evaluate(() => window.haru.load());
const headword = () => page.locator('.flashcard h2');

try {
  await launch();
  await button('Ôn tập flashcard').click();
  await expect(headword()).toHaveText('학교');
  await button('Tạo sổ').click();
  await dialog('Tạo sổ từ').getByRole('textbox', { name: 'Tên sổ', exact: true }).fill('Đồ ăn hôm nay');
  await dialog('Tạo sổ từ').getByRole('button', { name: 'Tạo sổ', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sổ này chưa có từ' })).toBeVisible();
  const deckId = await deckSelect().inputValue();
  await button('Thêm từ đã lưu').click();
  const picker = dialog('Thêm từ đã lưu');
  for (const word of ['밥', '물', '커피']) await picker.getByRole('checkbox', { name: `Chọn thêm ${word}`, exact: true }).check();
  await picker.getByRole('button', { name: 'Thêm 3 từ' }).click();
  await expect.poll(async () => (await load()).reviewDecks[0].wordIds).toEqual(['rice', 'water', 'coffee']);
  await expect(headword()).toHaveText('밥');
  await expect(page.locator('.review-summary')).toContainText('1 từ đến hạn');
  await button('Danh sách từ').click();
  await expect(list().getByRole('listitem').locator('strong[lang="ko"]')).toHaveText(['물', '밥']);
  await button('Đã bỏ ôn (1)').click();
  await expect(list().getByRole('listitem').locator('strong[lang="ko"]')).toHaveText(['커피']);
  await button('Luyện cả sổ').click();
  await expect(page.locator('.review-summary')).toContainText('2 từ trong lượt luyện riêng');
  for (const word of ['밥', '물']) {
    await expect(headword()).toHaveText(word);
    await page.locator('.flashcard-face').click();
    await page.getByRole('button', { name: /Đã nhớ/ }).click();
    await button('Từ tiếp theo').click();
  }
  await expect(headword()).toHaveCount(0);
  await expect.poll(async () => (await load()).words[2].level).toBe(4);
  const graded = await load();
  expect(graded.words[0]).toEqual(initial.words[0]);
  expect(graded.words[1].level).toBe(3);
  expect(graded.words[2].level).toBe(4);
  expect(graded.words[3]).toEqual(initial.words[3]);

  await button('Ôn theo lịch').click();
  await button('Danh sách từ').click();
  await list().getByRole('checkbox', { name: 'Chọn 물', exact: true }).check();
  await button('Gỡ 1 từ khỏi sổ').click();
  await expect(list().getByRole('checkbox', { name: 'Chọn 물', exact: true })).toHaveCount(0);
  await deckSelect().selectOption('');
  await button('Danh sách từ').click();
  await list().getByRole('checkbox', { name: 'Chọn 물', exact: true }).check();
  await button('Thêm vào sổ (1)').click();
  const assign = dialog('Thêm vào sổ flashcard');
  await assign.getByRole('combobox', { name: 'Sổ đích' }).selectOption(deckId);
  await assign.getByRole('button', { name: 'Thêm vào sổ', exact: true }).click();
  await expect.poll(async () => (await load()).reviewDecks[0].wordIds).toEqual(['rice', 'coffee', 'water']);

  await button('Đổi tên').click();
  await dialog('Đổi tên sổ').getByRole('textbox', { name: 'Tên sổ' }).fill('Đồ ăn và thức uống');
  await dialog('Đổi tên sổ').getByRole('button', { name: 'Lưu tên' }).click();
  await expect.poll(async () => (await load()).reviewDecks[0].name).toBe('Đồ ăn và thức uống');
  await app.close();
  app = null;

  await launch();
  await button('Ôn tập flashcard').click();
  await deckSelect().selectOption(deckId);
  await expect(deckSelect().locator('option:checked')).toHaveText('Đồ ăn và thức uống (3)');
  await button('Danh sách từ').click();
  await expect(list().getByRole('listitem').locator('strong[lang="ko"]')).toHaveText(['물', '밥']);
  await button('Từ vựng chủ đề').click();
  await page.getByRole('textbox', { name: 'Tìm chủ đề từ vựng' }).fill('커피');
  const topicAction = page.getByRole('button', { name: /^Đưa vào sổ flashcard/ });
  const topicCount = Number((await topicAction.innerText()).match(/\((\d+)\)/u)?.[1]);
  expect(topicCount).toBeGreaterThan(1);
  await topicAction.click();
  const topicDialog = dialog('Thêm vào sổ flashcard');
  await topicDialog.getByRole('textbox', { name: 'Tên sổ' }).fill('Cà phê');
  await topicDialog.getByRole('button', { name: 'Tạo sổ', exact: true }).click();
  await expect(deckSelect().locator('option:checked')).toHaveText(`Cà phê (${topicCount})`);
  await expect.poll(async () => (await load()).reviewDecks.length).toBe(2);
  const data = await load();
  expect(data.words.filter(word => word.word === '커피')).toHaveLength(1);
  const coffeeIds = data.reviewDecks.find(deck => deck.name === 'Cà phê').wordIds;
  expect(coffeeIds).toHaveLength(topicCount);
  expect(coffeeIds).toContain('coffee');
  expect(data.words.filter(word => coffeeIds.includes(word.id) && word.id !== 'coffee').every(word => word.word.includes('커피') && word.level === 0)).toBe(true);

  await button('Ôn ngẫu nhiên').click();
  const mix = dialog('Ôn ngẫu nhiên nhiều sổ');
  await expect(mix.getByRole('checkbox', { name: 'Chọn sổ Cà phê', exact: true })).toBeChecked();
  await mix.getByRole('checkbox', { name: 'Chọn sổ Đồ ăn và thức uống', exact: true }).check();
  await mix.getByRole('checkbox', { name: 'Chỉ ôn từ đến hạn', exact: true }).check();
  await expect(mix.getByRole('button', { name: `Bắt đầu ôn (${topicCount - 1} từ)`, exact: true })).toBeEnabled();
  await mix.getByRole('checkbox', { name: 'Chỉ ôn từ đến hạn', exact: true }).uncheck();
  const allowedIds = new Set([...coffeeIds, ...data.reviewDecks.find(deck => deck.id === deckId).wordIds]);
  const expected = data.words.filter(word => allowedIds.has(word.id) && !word.reviewPaused).map(word => word.word);
  expect(expected).toHaveLength(topicCount + 1);
  // With every random draw zero, Fisher–Yates moves the first card to the end.
  await page.evaluate(() => { window.restoreMixRandom = Math.random; Math.random = () => 0; });
  await mix.getByRole('button', { name: `Bắt đầu ôn (${expected.length} từ)`, exact: true }).click();
  await page.evaluate(() => { Math.random = window.restoreMixRandom; delete window.restoreMixRandom; });
  await expect(deckSelect().locator('option:checked')).toHaveText('2 sổ đang trộn');
  await button('Lật thẻ').click();
  for (const word of [...expected.slice(1), expected[0]]) {
    await expect(headword()).toHaveText(word);
    await page.locator('.flashcard-face').click();
    await page.getByRole('button', { name: /Chưa nhớ/ }).click();
    await button('Từ tiếp theo').click();
  }
  await expect(headword()).toHaveCount(0);
  await expect(page.locator('.review-summary')).toContainText('0 từ còn lại trong lượt trộn');
  await button('Kết thúc lượt trộn').click();
  await expect(deckSelect().locator('option:checked')).toHaveText(`Cà phê (${topicCount})`);

  await button('Xóa sổ').click();
  await dialog('Xóa sổ từ?').getByRole('button', { name: 'Xóa sổ', exact: true }).click();
  await expect.poll(async () => (await load()).reviewDecks.length).toBe(1);
  await button('Sổ từ vựng').click();
  await page.getByRole('button', { name: 'Xóa từ 커피', exact: true }).click();
  await dialog('Xóa từ đã lưu?').getByRole('button', { name: 'Xóa từ', exact: true }).click();
  await expect.poll(async () => (await load()).reviewDecks[0].wordIds).toEqual(['rice', 'water']);
  await button('Cài đặt').click();
  const zipPath = path.join(folder, 'deck-transfer.zip');
  await app.evaluate(({ dialog }, file) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: file }); }, zipPath);
  await button('Xuất gói chuyển máy (.zip)').click();
  await expect(page.getByText('Đã xuất gói chuyển máy gồm bộ từ, ví dụ và tiến độ học.', { exact: true })).toBeVisible();
  const zip = await JSZip.loadAsync(await readFile(zipPath));
  const transferred = JSON.parse(await zip.file('HaruData/learning.json').async('string'));
  expect(transferred.reviewDecks).toEqual((await load()).reviewDecks);
  console.log('PASS: scoped decks, mixed due/full practice, actual shuffled order, no duplicated or outside cards, restart and transfer.');
} finally {
  if (app) await app.close();
}
