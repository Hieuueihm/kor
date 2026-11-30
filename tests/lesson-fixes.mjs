import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { initialState, exercise, normalize } from '../shared/core.mjs';
const folder = await mkdtemp(path.join(tmpdir(), 'haru-lesson-fixes-'));
const state = initialState();
state.lessons = [{ id: 'timing', title: 'Câu nối liền', author: 'Test', source: 'import', videoId: 'WaBNd5Jh4fQ', segments: [
  { text: '저는 매일 한국어를 공부해요.', translation: 'Tôi học tiếng Hàn mỗi ngày.', offset: 1, duration: 2 },
  { text: '학교에 가요.', translation: 'Tôi đến trường.', offset: 3, duration: 2 }
] }];
await writeFile(path.join(folder, 'learning.json'), JSON.stringify(state));
const env = { ...process.env, HARU_TEST_DATA: folder }; delete env.ELECTRON_RUN_AS_NODE;
const app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath, args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
try {
  const page = await app.firstWindow(); page.setDefaultTimeout(12000);
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await expect(page.getByRole('heading', { name: 'Học cùng video' })).toBeVisible();
  await page.addInitScript(() => {
    window.__trace = []; window.__rate = 1; window.__time = 0;
    window.YT = { Player: class {
      constructor(mount, options) {
        this.time = 0; this.state = -1;
        this.frame = document.createElement('iframe'); this.frame.src = 'about:blank'; mount.replaceWith(this.frame);
        this.timer = setInterval(() => { if (this.state === 1) { this.time += .02 * window.__rate; window.__time = this.time; } }, 20);
        setTimeout(() => options.events.onReady({ target: this }), 0);
      }
      getIframe() { return this.frame; }
      getCurrentTime() { return this.time; }
      getPlayerState() { return this.state; }
      getPlaybackRate() { return window.__rate; }
      seekTo(time) { clearTimeout(this.pauseTimer); this.pauseTimer = null; this.time = time; window.__time = time; window.__trace.push({ action: 'seek', time }); }
      playVideo() { clearTimeout(this.pauseTimer); this.pauseTimer = null; this.state = 1; }
      pauseVideo() { if (this.pauseTimer) return; window.__trace.push({ action: 'pause-request', time: this.time }); this.pauseTimer = setTimeout(() => { this.state = 2; this.pauseTimer = null; window.__trace.push({ action: 'paused', time: this.time }); }, 100); }
      destroy() { clearInterval(this.timer); clearTimeout(this.pauseTimer); this.frame.remove(); }
    } };
  });
  await app.evaluate(({ session }) => session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (details, callback) => callback({ cancel: !details.url.startsWith('http://127.0.0.1:') })));
  await page.reload();
  await expect(page.locator('.youtube-player')).toHaveAttribute('data-ready', 'true');
  await page.getByRole('button', { name: 'Nghe lại câu này', exact: true }).click();
  await expect(page.getByText('Đang chờ đáp án', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__trace.some(event => event.action === 'paused'))).toBe(true);
  let trace = await page.evaluate(() => window.__trace);
  expect(trace.find(event => event.action === 'pause-request').time).toBeLessThan(2.9);
  expect(trace.find(event => event.action === 'paused').time).toBeLessThan(3);
  await expect(page.locator('.exercise-meta')).toContainText('CÂU 01');
  // Direct chips open the save form where the user clicked, and work offline.
  await page.locator('.word-chips').getByRole('button', { name: '공부해요', exact: true }).click();
  let dialog = page.getByRole('dialog', { name: 'Giữ lại một từ mới.' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Từ hoặc cụm từ tiếng Hàn' })).toHaveValue('공부해요');
  await expect(dialog.locator('.meaning-options')).toContainText('공부하다');
  await dialog.locator('.meaning-options button').first().click();
  await expect(dialog.getByRole('textbox', { name: 'Nghĩa tiếng Việt', exact: true })).not.toHaveValue('');
  await mkdir('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/haru-inline-save-fixed.png', fullPage: false });
  await dialog.getByRole('button', { name: 'Lưu từ mới', exact: true }).click();
  await expect.poll(() => page.evaluate(async () => (await window.haru.load()).words.length)).toBe(1);
  const saved = (await page.evaluate(() => window.haru.load())).words[0];
  expect(saved.word).toBe('공부해요'); expect(saved.meaning).not.toBe(''); expect(saved.context).toBe(state.lessons[0].segments[0].text); expect(saved.videoId).toBe('WaBNd5Jh4fQ'); expect(saved.offset).toBe(1);
  const expected = normalize(exercise(state.lessons[0].segments[0].text).blanks[0].word);
  await page.getByRole('textbox', { name: 'Từ còn thiếu' }).fill(expected);
  await page.getByRole('button', { name: 'Kiểm tra đáp án', exact: true }).click();
  await expect(page.locator('.exercise-meta')).toContainText('CÂU 02');
  await page.getByRole('textbox', { name: 'Từ còn thiếu' }).fill('bản nháp câu 2');
  await page.getByRole('button', { name: 'Câu trước', exact: true }).click();
  await expect(page.locator('.korean-sentence')).toContainText(expected);
  await expect(page.getByText('Chính xác! 잘했어요!', { exact: true })).toBeVisible();
  await expect(page.locator('.translation-row')).toContainText('Tôi học tiếng Hàn mỗi ngày.');
  await page.waitForTimeout(1000);
  await expect(page.locator('.exercise-meta')).toContainText('CÂU 01');
  // Returning to a completed cue does not trigger auto advance again.
  await page.getByRole('button', { name: `Lưu từ ${expected}`, exact: true }).click();
  await expect(dialog).toBeVisible(); await dialog.getByRole('button', { name: 'Hủy', exact: true }).click();
  await page.getByRole('button', { name: 'Câu tiếp theo', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Từ còn thiếu' })).toHaveValue('bản nháp câu 2');
  await page.getByRole('button', { name: 'Xem đáp án', exact: true }).click();
  await page.getByRole('button', { name: 'Câu trước', exact: true }).click();
  await expect(page.getByText('Đã lưu trên máy', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Chính xác! 잘했어요!', { exact: true })).toBeVisible();
  await page.waitForTimeout(1000); await expect(page.locator('.exercise-meta')).toContainText('CÂU 01');
  await page.getByRole('combobox', { name: 'Độ khó' }).selectOption('hard');
  await expect(page.getByRole('textbox', { name: 'Từ còn thiếu' })).toHaveCount(2);
  await page.getByRole('combobox', { name: 'Độ khó' }).selectOption('normal');
  await expect(page.locator('.korean-sentence')).toContainText(expected);
  await page.getByRole('button', { name: 'Câu tiếp theo', exact: true }).click();
  await expect(page.getByText('Đáp án để bạn ghi nhớ', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Câu trước', exact: true }).click();
  await page.getByRole('button', { name: 'Làm lại câu', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Từ còn thiếu' })).toHaveValue('');
  await expect(page.locator('.korean-sentence')).not.toContainText(expected);
  await page.getByRole('button', { name: 'Câu tiếp theo', exact: true }).click();
  await page.getByRole('button', { name: 'Câu trước', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Từ còn thiếu' })).toHaveValue('');
  await page.evaluate(() => { window.__rate = 1.5; window.__trace = []; });
  await page.getByRole('button', { name: 'Nghe lại câu này', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__trace.some(event => event.action === 'paused'))).toBe(true);
  trace = await page.evaluate(() => window.__trace);
  expect(trace.find(event => event.action === 'paused').time).toBeLessThan(3);
  expect(errors).toEqual([]);
  console.log('PASS: saved answers/results/drafts and translations on cue return/reload; no repeated auto advance; explicit retry and difficulty isolation; direct offline word/chip save with context/video; pause before next cue even with iframe latency and 1.5x speed.');
} catch (error) { await (await app.firstWindow()).screenshot({ path: 'test-results/haru-lesson-fixes-failure.png', fullPage: false }); throw error; }
finally { await app.close(); }
