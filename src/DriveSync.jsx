import React, { useEffect, useState } from 'react';
import { Cloud, FolderOpen } from 'lucide-react';

export default function DriveSync({ onPreview }) {
  const [status, setStatus] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    const refresh = () => window.haru.driveStatus().then(value => { if (live) setStatus(value); }).catch(failure => { if (live) setError(failure.message); });
    refresh();
    const timer = setInterval(refresh, 3000);
    return () => { live = false; clearInterval(timer); };
  }, []);
  const run = async action => {
    setBusy(true); setError('');
    try { setStatus(await action()); }
    catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };
  return <section className="panel drive-sync">
    <div className="section-title-row"><h3><Cloud size={18} />Google Drive tự động</h3></div>
    <p className="muted">Đăng nhập Google Drive for desktop, rồi chọn thư mục Drive một lần. Haru tự cập nhật từ vựng, sổ từ và lịch ôn sau mỗi thay đổi.</p>
    {status?.folder && <div className="data-location">
      <code>{status.folder}</code>
      <p role="status">{status.error || (status.pending ? 'Đang chờ ghi dữ liệu…' : status.lastSavedAt ? `Đã ghi vào thư mục Drive lúc ${new Date(status.lastSavedAt).toLocaleString('vi-VN')}.` : 'Đang chuẩn bị dữ liệu…')}</p>
      <p>Google Drive for desktop tải tệp lên đám mây. Xem biểu tượng Drive để kiểm tra đã tải lên xong.</p>
    </div>}
    <div className="backup-actions">
      <button className="primary" disabled={busy || !status} onClick={() => run(() => window.haru.connectDrive())}>{status?.folder ? 'Đổi thư mục Drive' : 'Chọn thư mục Google Drive'}</button>
      {status?.folder && <>
        <button className="secondary" disabled={busy} onClick={() => window.haru.openDriveFolder()}><FolderOpen size={16} />Mở thư mục Drive</button>
        {status.error && <button className="secondary" disabled={busy} onClick={() => run(() => window.haru.retryDrive())}>Thử lại ngay</button>}
        <button className="text-button" disabled={busy} onClick={() => run(() => window.haru.disconnectDrive())}>Ngừng đồng bộ</button>
      </>}
      <button className="secondary" disabled={busy} onClick={async () => {
        setBusy(true); setError('');
        try { const value = await window.haru.restoreDrive(); if (value) onPreview(value); }
        catch (failure) { setError(failure.message); }
        finally { setBusy(false); }
      }}>Khôi phục dữ liệu từ Drive</button>
    </div>
    {error && <p className="inline-error" role="alert">{error}</p>}
  </section>;
}
