const fs = require('node:fs/promises');
module.exports = async function chooseImage({ dialog, nativeImage, window }) {
  const selected = await dialog.showOpenDialog(window, { title: 'Chọn ảnh minh họa cho từ', properties: ['openFile'], filters: [{ name: 'Ảnh PNG, JPEG, WebP', extensions: ['png', 'jpg', 'jpeg', 'webp'] }] });
  if (selected.canceled) return null;
  const file = selected.filePaths[0];
  const info = await fs.stat(file);
  if (!info.isFile() || info.size > 10_000_000) throw new Error('Chọn tệp ảnh nhỏ hơn 10 MB.');
  const original = nativeImage.createFromBuffer(await fs.readFile(file));
  if (original.isEmpty()) throw new Error('Không đọc được ảnh này. Hãy chọn ảnh PNG, JPEG hoặc WebP khác.');
  const size = original.getSize();
  const ratio = Math.min(1, 640 / Math.max(size.width, size.height));
  const image = original.resize({ width: Math.max(1, Math.round(size.width * ratio)), height: Math.max(1, Math.round(size.height * ratio)), quality: 'best' });
  let bytes = image.toPNG(), mime = 'png';
  if (bytes.length > 500_000) { bytes = image.toJPEG(80); mime = 'jpeg'; }
  if (bytes.length > 1_000_000) throw new Error('Ảnh vẫn quá lớn sau khi thu gọn. Hãy chọn ảnh đơn giản hơn.');
  return { kind: 'custom', alt: 'Ảnh minh họa bạn chọn', dataUrl: `data:image/${mime};base64,${bytes.toString('base64')}` };
};
