import { _electron as electron, expect } from '@playwright/test';
import executablePath from 'electron';
import { mkdtemp } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
const env = { ...process.env, HARU_TEST_DATA: await mkdtemp(path.join(tmpdir(), 'haru-example-live-')) }; delete env.ELECTRON_RUN_AS_NODE;
const app = await electron.launch({ executablePath: process.env.HARU_EXECUTABLE || executablePath, args: process.env.HARU_EXECUTABLE ? [] : ['.'], env });
try {
  const page = await app.firstWindow(); await expect(page.getByRole('heading', { name: 'Học cùng video' })).toBeVisible();
  const result = await page.evaluate(() => window.haru.translateExample('저는 매일 한국어를 공부해요.'));
  expect(result.source).toBe('MyMemory'); expect(result.translation).toMatch(/học/i);
  expect(await page.evaluate(() => window.haru.translateExample('저는 매일 한국어를 공부해요.'))).toEqual(result);
  console.log('PASS: live Korean–Vietnamese sentence translation through the app, no API key, with persistent cache reuse.');
} finally { await app.close(); }
