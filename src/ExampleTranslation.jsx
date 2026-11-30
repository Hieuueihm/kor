import React, { useEffect, useRef, useState } from 'react';
import { cachedExample, translateExample } from './example-client.mjs';

export default function ExampleTranslation({ text, provided = '', source = '', onTranslated, immediate = false }) {
  const sentence = String(text || '').normalize('NFC').trim();
  const host = useRef(), notify = useRef(onTranslated); notify.current = onTranslated;
  const [visible, setVisible] = useState(immediate), [retry, setRetry] = useState(0);
  const [state, setState] = useState(null);
  useEffect(() => {
    if (immediate) { setVisible(true); return; }
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); } }, { rootMargin: '80px' });
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, [sentence, immediate]);
  useEffect(() => {
    let live = true;
    if (!visible || !sentence) return;
    if (provided?.trim()) { setState({ text: sentence, translation: provided, source: source || 'Bản dịch đã lưu' }); return; }
    const cached = cachedExample(sentence);
    setState(cached || { text: sentence, busy: true });
    translateExample(sentence).then(value => { if (live) { setState(value); notify.current?.(value); } }).catch(error => { if (live) setState({ text: sentence, error: error.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '') }); });
    return () => { live = false; };
  }, [sentence, provided, source, visible, retry]);
  if (!sentence) return null;
  const value = state?.text === sentence ? state : provided ? { translation: provided, source: source || 'Bản dịch đã lưu' } : null;
  return <div className="example-translation" ref={host} aria-label="Nghĩa tiếng Việt của ví dụ"><span className="example-translation-label">NGHĨA CẢ CÂU</span>{value?.translation ? <><p lang="vi">{value.translation}</p><small>{['MyMemory', 'Microsoft Translator'].includes(value.source) ? `Dịch máy · ${value.source}` : value.source}</small></> : value?.error ? <><p className="example-translation-error" role="status">{value.error}</p><button className="text-button purple" onClick={() => { setVisible(true); setRetry(value => value + 1); }}>Thử dịch lại</button></> : <p className="muted">{visible ? 'Đang dịch nghĩa câu…' : 'Nghĩa câu sẽ được tải khi xem tới.'}</p>}</div>;
}
