import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { localWordMeanings } from '../shared/word-meanings.mjs';
import { getLocalCatalog } from './catalog-client.mjs';
import { translateExample } from './example-client.mjs';

export default function InlineKorean({ text = '' }) {
  const [active, setActive] = useState(null), [lookup, setLookup] = useState(null);
  const openTimer = useRef(), closeTimer = useRef(), popup = useRef(), host = useRef();
  const termNow = useRef(); termNow.current = active?.term;
  const activeNow = useRef();
  const keep = () => clearTimeout(closeTimer.current);
  const close = () => { clearTimeout(openTimer.current); clearTimeout(closeTimer.current); activeNow.current = null; termNow.current = null; setActive(null); };
  const show = (element, term, pinned) => {
    keep(); clearTimeout(openTimer.current);
    const rect = element.getBoundingClientRect();
    window.dispatchEvent(new CustomEvent('haru-inline-lookup', { detail: host.current }));
    if (termNow.current !== term) setLookup(null);
    const next = { term, pinned, left: Math.max(10, Math.min(rect.left, window.innerWidth - 350)), top: Math.max(10, Math.min(rect.bottom + 7, window.innerHeight - 300)) };
    activeNow.current = next; termNow.current = term; setActive(next);
  };
  useEffect(() => {
    if (!active) return;
    const dismiss = event => { if (!host.current?.contains(event.target) && !popup.current?.contains(event.target)) close(); };
    const escape = event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } };
    const other = event => { if (event.detail !== host.current) close(); };
    const scroll = event => { if (!activeNow.current?.pinned && (!(event.target instanceof Node) || !popup.current?.contains(event.target))) close(); };
    document.addEventListener('pointerdown', dismiss); document.addEventListener('keydown', escape);
    window.addEventListener('haru-inline-lookup', other); window.addEventListener('scroll', scroll, true);
    return () => { clearTimeout(openTimer.current); clearTimeout(closeTimer.current); document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape); window.removeEventListener('haru-inline-lookup', other); window.removeEventListener('scroll', scroll, true); };
  }, [!!active]);
  useEffect(() => () => { clearTimeout(openTimer.current); clearTimeout(closeTimer.current); termNow.current = null; }, []);
  useEffect(() => {
    let live = true;
    setLookup(null);
    if (active) getLocalCatalog().then(catalog => { if (live) setLookup({ items: localWordMeanings(active.term, catalog) }); }).catch(error => { if (live) setLookup({ error: error.message }); });
    return () => { live = false; };
  }, [active?.term]);
  useEffect(close, [text]);
  const leave = () => { clearTimeout(openTimer.current); if (!activeNow.current?.pinned) closeTimer.current = setTimeout(() => { if (!activeNow.current?.pinned) close(); }, 250); };
  const translate = async () => {
    const term = active.term;
    activeNow.current = { ...activeNow.current, pinned: true };
    setActive(previous => ({ ...previous, pinned: true })); setLookup(previous => ({ ...previous, busy: true, error: '' }));
    try { const result = await translateExample(term); if (termNow.current === term) setLookup(previous => ({ ...previous, busy: false, machine: result })); }
    catch (error) { if (termNow.current === term) setLookup(previous => ({ ...previous, busy: false, error: error.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '') })); }
  };
  return <span ref={host} className="inline-korean">{String(text).split(/([\p{L}\p{N}]+(?:[·-][\p{L}\p{N}]+)*)/u).map((token, index) => /[가-힣]/u.test(token) ? <button type="button" className="inline-korean-word" aria-label={`Tra nghĩa ${token}`} key={index} onPointerEnter={event => { if (event.pointerType === 'touch') return; const element = event.currentTarget; clearTimeout(openTimer.current); openTimer.current = setTimeout(() => show(element, token, false), 350); }} onPointerLeave={leave} onFocus={event => show(event.currentTarget, token, false)} onClick={event => { event.stopPropagation(); show(event.currentTarget, token, true); }}>{token}</button> : token)}{active && createPortal(<section className="inline-word-popover" ref={popup} role="dialog" aria-label={`Nghĩa của ${active.term}`} style={{ left: active.left, top: active.top }} onPointerEnter={keep} onPointerLeave={leave}><div className="section-title-row"><strong lang="ko">{active.term}</strong><button className="icon" aria-label="Đóng nghĩa nhanh" onClick={close}><X size={16} /></button></div>{!lookup && <p>Đang tra nghĩa ngoại tuyến…</p>}{lookup?.items?.slice(0, 5).map((item, index) => <div className="inline-meaning" key={index}>{item.reason && <small><span lang="ko">{item.headword}</span> · {item.reason}</small>}<strong>{item.meaning}</strong><p>{item.definition}</p></div>)}{lookup?.items?.length === 0 && <p>Chưa tìm thấy nghĩa ngoại tuyến cho dạng này.</p>}{lookup?.machine && <div className="inline-meaning"><strong>{lookup.machine.translation}</strong><small>Dịch máy · {lookup.machine.source} · Đối chiếu ngữ cảnh câu</small></div>}{lookup?.error && <p className="lookup-error" role="status">{lookup.error}</p>}<div className="inline-reference-links"><button className="text-button purple" onClick={() => window.haru.openReference('naver', active.term, { context: text }).catch(error => setLookup(previous => ({ ...previous, error: error.message })))}>Tra Naver</button><button className="text-button purple" onClick={() => window.haru.openReference('papago', active.term, { context: text }).catch(error => setLookup(previous => ({ ...previous, error: error.message })))}>Tra Papago</button></div><div className="inline-lookup-footer"><small>{lookup?.items?.length ? 'NIKL · CC BY-SA 2.0 KR' : 'Tra nhanh tại chỗ'}</small><button className="text-button purple" disabled={lookup?.busy} onClick={translate}>{lookup?.busy ? 'Đang dịch…' : 'Dịch nhanh từ này'}</button></div></section>, document.body)}</span>;
}
