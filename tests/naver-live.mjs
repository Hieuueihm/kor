import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
const env = { ...process.env, HARU_TEST_DATA: await mkdtemp(path.join(tmpdir(), 'haru-naver-live-')) }; delete env.ELECTRON_RUN_AS_NODE;
const app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath, args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
try {
  const page = await app.firstWindow();
  await expect(page.getByRole('heading', { name: 'Học cùng video' })).toBeVisible();
  await page.locator('nav').getByRole('button', { name: 'Tra từ', exact: true }).click();
  const cases = [
    { provider: 'naver', button: 'Tra Naver Hàn–Việt', word: '음주', meaning: /uống rượu/i },
    { provider: 'naver', button: 'Tra Naver Hàn–Việt', word: '눈', meaning: /mắt/i },
    { provider: 'papago', button: 'Dịch trên Papago', word: '학교', meaning: /trường/i },
  ];
  for (const [index, { provider, button, word, meaning }] of cases.entries()) {
    await page.getByRole('textbox', { name: 'Từ cần tra', exact: true }).fill(word);
    const next = app.waitForEvent('window', { predicate: p => p.url().includes('/reference.html') });
    await page.getByRole('button', { name: button, exact: true }).click();
    const browser = await next;
    await expect(browser.getByRole('button', { name: 'Thêm vào sổ từ', exact: true })).toBeVisible();
    await expect(async () => {
      const remote = await app.evaluate(async ({ webContents }, provider) => {
        const contents = webContents.getAllWebContents().find(item => item.getURL().startsWith(provider === 'naver' ? 'https://korean.dict.naver.com/' : 'https://papago.naver.com/'));
        return contents ? { url: contents.getURL(), body: await contents.executeJavaScript('document.body?.innerText || ""'), bridge: await contents.executeJavaScript('[typeof window.haru, typeof window.referenceView]'), preload: contents.getLastWebPreferences().preload } : null;
      }, provider);
      expect(remote?.body).toContain(word);
      expect(remote.body).toMatch(meaning);
      expect(remote.bridge).toEqual(['undefined','undefined']); expect(remote.preload).toBeFalsy();
    }).toPass({ timeout: 35000 });
    await expect(browser.getByRole('textbox', { name: 'Nghĩa đã chọn', exact: true })).toHaveValue('');
    await browser.getByRole('button', { name: 'Thêm vào sổ từ', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Giữ lại một từ mới.' });
    await expect(dialog.getByRole('textbox', { name: 'Nghĩa tiếng Việt', exact: true })).toHaveValue(meaning);
    await dialog.getByRole('button', { name: 'Lưu từ mới', exact: true }).click();
    await expect.poll(() => page.evaluate(async () => (await window.haru.load()).words.length)).toBe(index + 1);
    const saved = (await page.evaluate(() => window.haru.load())).words[0];
    expect(saved.word).toBe(word); expect(saved.referenceProvider).toBe(provider); expect(saved.level).toBe(0);
  }
  await mkdir('test-results', { recursive: true });
  await page.getByRole('button', { name: 'Sổ từ vựng', exact: true }).click();
  await page.screenshot({ path: 'test-results/haru-papago-saved-live.png', fullPage: false });
  console.log('PASS: one-click Vietnamese meaning from real Naver entry/search results and Papago translation, saved with its source and review schedule.');
} catch (error) { await mkdir('test-results', { recursive: true }); await (await app.firstWindow()).screenshot({ path: 'test-results/haru-reference-live-failure.png', fullPage: false }); throw error; }
finally { await app.close(); }
