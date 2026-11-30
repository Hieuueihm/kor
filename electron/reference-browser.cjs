const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

// Runs in the remote view's isolated world. Read the rendered result for this
// exact word, without depending on private Naver or Papago endpoints.
function displayedMeaning(provider, word) {
  const clean = text => text?.normalize('NFC').replace(/\s+/gu, ' ').trim() || '';
  const matchesWord = text => clean(text) === clean(word);
  const visible = element => element?.getClientRects().length > 0;
  const withoutLabels = (element, labels) => {
    const copy = element.cloneNode(true);
    copy.querySelectorAll(labels).forEach(label => label.remove());
    return clean(copy.textContent);
  };

  if (provider === 'papago' && location.origin === 'https://papago.naver.com') {
    const input = document.querySelector('[data-testid="source-editor"][lang="ko"]');
    const output = document.querySelector('[data-testid="target-editor"][lang="vi"]');
    const params = new URLSearchParams(location.search);
    if (matchesWord(input?.innerText) && matchesWord(params.get('text') ?? params.get('st')) && visible(output)) {
      return clean(output.innerText);
    }
  }
  if (provider !== 'naver' || location.origin !== 'https://korean.dict.naver.com' || location.pathname !== '/kovidict/') return '';

  if (location.hash.startsWith('#/entry/kovi/')) {
    const headword = document.querySelector('.entry_title .word[lang="ko"]');
    if (!visible(headword) || !matchesWord(withoutLabels(headword, 'sup'))) return '';
    const sense = [...document.querySelectorAll('.mean_desc .mean[lang="vi"]')].find(visible);
    return clean(sense?.innerText);
  }
  if (location.hash.startsWith('#/search?')) {
    const rows = document.querySelectorAll('.row .origin > a[lang="ko"][href^="#/entry/kovi/"]');
    const headword = [...rows].find(link => visible(link) && matchesWord(withoutLabels(link, 'sup')));
    const sense = [...(headword?.closest('.row').querySelectorAll('.mean[lang="vi"]') ?? [])].find(visible);
    if (sense) return withoutLabels(sense, '.word_class, .related_word');
  }
  return '';
}

module.exports = function createReferenceBrowser({ BrowserWindow, WebContentsView, Menu, ipcMain, contract }) {
  let browser, view, parent, origin, state, context, navigation = 0;
  const validSender = event => browser && !browser.isDestroyed() && event.senderFrame === browser.webContents.mainFrame && new URL(event.senderFrame.url).origin === origin && new URL(event.senderFrame.url).pathname === '/reference.html';
  const requireSender = event => { if (!validSender(event)) throw new Error('Yêu cầu không hợp lệ.'); };
  const location = () => { const actual = view?.webContents.getURL(); return contract.allowedReferenceURL(actual) && !view.webContents.isLoadingMainFrame() ? actual : state?.requestedURL || ''; };
  const publish = () => { if (browser && !browser.isDestroyed()) browser.webContents.send('reference:state', { ...state, url: location() }); };
  async function load(provider, query) {
    const url = contract.referenceURL(provider, query);
    const ticket = ++navigation;
    state = { provider, query, requestedURL: url, word: query.trim().length <= 200 ? query.normalize('NFC').trim() : '', meaning: '', error: '' };
    publish();
    try { await view.webContents.loadURL(url); }
    catch (error) { if (ticket === navigation && browser && error.code !== 'ERR_ABORTED' && error.errno !== -3) { state.error = 'Chưa mở được trang. Kiểm tra mạng; bạn vẫn có thể nhập nghĩa và thêm từ vào sổ.'; publish(); } }
    if (ticket === navigation) publish();
  }
  const selectedText = async () => {
    if (!view || view.webContents.isDestroyed() || !contract.allowedReferenceURL(view.webContents.getURL())) return '';
    return view.webContents.executeJavaScript(`(() => { const field = document.activeElement; if (field && typeof field.selectionStart === 'number' && typeof field.value === 'string' && field.selectionEnd > field.selectionStart) return field.value.slice(field.selectionStart, field.selectionEnd); return window.getSelection()?.toString() || ''; })()`, true);
  };
  async function findMeaning(contents, provider, word, ticket) {
    const code = `(${displayedMeaning.toString()})(${JSON.stringify(provider)}, ${JSON.stringify(word)})`;
    const deadline = Date.now() + 3000;
    while (ticket === navigation && !contents.isDestroyed()) {
      if (!contents.isLoadingMainFrame() && contract.allowedReferenceURL(contents.getURL())) {
        const text = await contents.executeJavaScriptInIsolatedWorld(1001, [{ code }]).catch(() => '');
        if (typeof text === 'string' && text.length <= 500 && /\p{Script=Latin}/u.test(text)) return text;
      }
      if (Date.now() >= deadline) return '';
      await delay(120);
    }
    return '';
  }
  ipcMain.handle('reference:state', event => { requireSender(event); return { ...state, url: location() }; });
  ipcMain.handle('reference:query', async (event, provider, query) => { requireSender(event); return load(provider, query); });
  ipcMain.handle('reference:back', event => { requireSender(event); if (view.webContents.navigationHistory.canGoBack()) view.webContents.navigationHistory.goBack(); });
  ipcMain.handle('reference:selection', async event => { requireSender(event); const text = await selectedText(); if (text.length > 500) throw new Error('Chọn một nghĩa ngắn hơn 500 ký tự.'); return text.trim(); });
  ipcMain.handle('reference:take', async (event, values) => {
    requireSender(event);
    if (!values || typeof values.word !== 'string' || typeof values.meaning !== 'string') throw new Error('Từ hoặc nghĩa không hợp lệ.');
    const ticket = navigation;
    const contents = view.webContents;
    const provider = state.provider;
    const payload = contract.referenceSelection({ provider, word: values.word, meaning: values.meaning, url: location(), context });
    if (!payload.meaning) {
      const selected = (await selectedText().catch(() => '')).trim();
      payload.meaning = selected.length <= 500 && /\p{Script=Latin}/u.test(selected)
        ? selected
        : await findMeaning(contents, provider, payload.word, ticket);
    }
    if (ticket !== navigation) return false;
    if (!payload.meaning) throw new Error('Chưa lấy được nghĩa cho từ này. Thử Papago, hoặc bôi đen hay nhập nghĩa rồi thêm lại.');
    payload.sourceUrl = location();
    parent.webContents.send('reference:selected', payload);
    parent.show(); parent.focus(); browser.close();
    return true;
  });
  return async (appWindow, appOrigin, provider, input, suppliedContext) => {
    contract.referenceURL(provider, input);
    context = contract.referenceContext(suppliedContext);
    parent = appWindow; origin = appOrigin;
    if (browser && !browser.isDestroyed()) { browser.show(); browser.focus(); await load(provider, input); return; }
    state = { provider, query: input, requestedURL: contract.referenceURL(provider, input), word: input.length <= 200 ? input : '', meaning: '', error: '' };
    browser = new BrowserWindow({ parent, title: 'Tra Naver / Papago · Haru', width: 1180, height: 880, minWidth: 850, minHeight: 620, autoHideMenuBar: true, backgroundColor: '#fff', webPreferences: { preload: path.join(__dirname, 'preload-reference.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false } });
    view = new WebContentsView({ webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
    const ownedView = view;
    browser.contentView.addChildView(view);
    const resize = () => { if (!browser || browser.isDestroyed()) return; const [width, height] = browser.getContentSize(); view.setBounds({ x: 0, y: 172, width, height: Math.max(0, height - 172) }); };
    resize(); browser.on('resize', resize);
    browser.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    browser.webContents.on('will-navigate', (event, target) => { if (new URL(target).origin !== origin || new URL(target).pathname !== '/reference.html') event.preventDefault(); });
    view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    view.webContents.on('will-navigate', (event, target) => { if (!contract.allowedReferenceURL(target)) event.preventDefault(); });
    view.webContents.on('did-navigate', publish); view.webContents.on('did-navigate-in-page', publish);
    view.webContents.on('context-menu', (_event, params) => {
      const text = params.selectionText?.trim(); if (!text) return;
      const template = [];
      if (/[가-힣]/u.test(text) && text.length <= 200) template.push({ label: 'Dùng làm từ muốn ôn', click: () => { state.word = text; publish(); } });
      if (text.length <= 500) template.push({ label: 'Dùng làm nghĩa để lưu', click: () => { state.meaning = text; publish(); } });
      template.push({ type: 'separator' }, { role: 'copy', label: 'Sao chép' });
      Menu.buildFromTemplate(template).popup({ window: browser });
    });
    browser.on('closed', () => { navigation++; browser = null; view = null; if (!ownedView.webContents.isDestroyed()) ownedView.webContents.close({ waitForBeforeUnload: false }); });
    await browser.loadURL(`${origin}/reference.html`);
    await load(provider, input);
  };
};
