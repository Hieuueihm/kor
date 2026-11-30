const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');

module.exports = function createDriveSync({ root, profileRoot, validate, translations }) {
  const configFile = path.join(profileRoot, 'drive-sync.json');
  let config = {}, timer, retryTimer, queue = Promise.resolve(), requested = 0, completed = 0;
  let status = { folder: '', lastSavedAt: null, pending: false, error: '' };
  const atomic = async (file, content) => {
    const temp = file + '.' + crypto.randomUUID() + '.tmp';
    try { await fs.writeFile(temp, content, { flag: 'wx' }); await fs.rename(temp, file); }
    finally { await fs.unlink(temp).catch(() => {}); }
  };
  async function init() {
    try { config = JSON.parse(await fs.readFile(configFile, 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') status.error = 'Không đọc được cấu hình đồng bộ. Hãy chọn lại thư mục Drive.'; }
    status.folder = config.folder || '';
    status.lastSavedAt = config.lastSavedAt || null;
  }
  async function flush() {
    clearTimeout(timer);
    queue = queue.then(async () => {
      if (!config.folder || requested === completed) return;
      const revision = requested;
      status.pending = true;
      try {
        // Require the selected mount to exist. Never recreate a disconnected drive.
        if (!(await fs.stat(config.parent)).isDirectory()) throw new Error('Drive unavailable');
        const learning = await fs.readFile(path.join(root, 'learning.json'), 'utf8');
        validate(JSON.parse(learning));
        const target = path.join(config.folder, 'HaruData');
        await fs.mkdir(target, { recursive: true });
        const cache = JSON.stringify(await translations.snapshot());
        await atomic(path.join(target, 'example-translations.json'), cache);
        for (const name of ['vocabulary.json', 'vocabulary.sha256', 'LICENSE-SOURCE.txt']) {
          try { await fs.copyFile(path.join(root, name), path.join(target, name), require('node:fs').constants.COPYFILE_EXCL); }
          catch (error) { if (!['EEXIST', 'ENOENT'].includes(error.code)) throw error; }
        }
        await atomic(path.join(target, 'learning.json'), learning);
        status.lastSavedAt = Date.now();
        status.error = '';
        config.lastSavedAt = status.lastSavedAt;
        await atomic(configFile, JSON.stringify(config));
        completed = revision;
      } catch {
        status.error = 'Chưa ghi được vào thư mục Drive. Kiểm tra ổ Drive và quyền ghi. Haru sẽ tự thử lại.';
        clearTimeout(retryTimer);
        retryTimer = setTimeout(() => { flush(); }, 30000);
        retryTimer.unref();
      } finally { status.pending = requested !== completed; }
    });
    return queue;
  }
  function schedule() {
    if (!config.folder) return;
    requested++;
    status.pending = true;
    clearTimeout(timer);
    timer = setTimeout(() => { flush(); }, 2000);
    timer.unref();
  }
  async function connect(parent) {
    await queue;
    const selected = await fs.realpath(parent);
    const source = await fs.realpath(root);
    const relative = path.relative(source, selected);
    if (!relative || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Chọn thư mục Drive nằm ngoài thư mục HaruData.');
    const deviceId = config.deviceId || crypto.randomUUID();
    const deviceName = os.hostname().replace(/[^a-zA-Z0-9_-]/g, '_') || 'PC';
    config = { parent: selected, deviceId, folder: path.join(selected, 'Haru', deviceName + '-' + deviceId.slice(0, 8)) };
    await atomic(configFile, JSON.stringify(config));
    status = { folder: config.folder, lastSavedAt: null, pending: true, error: '' };
    requested++;
    await flush();
    return { ...status };
  }
  async function disconnect() {
    clearTimeout(timer); clearTimeout(retryTimer);
    await queue;
    config = { deviceId: config.deviceId };
    await atomic(configFile, JSON.stringify(config));
    status = { folder: '', lastSavedAt: null, pending: false, error: '' };
    return { ...status };
  }
  return { init, schedule, flush, connect, disconnect, status: () => ({ ...status }) };
};
