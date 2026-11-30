import React, { useEffect, useMemo, useRef, useState } from 'react';
import InlineKorean from './InlineKorean.jsx';
import { ImagePlus, Search, X } from 'lucide-react';
import catalog from '../data/illustrations.json';
import { illustrationForWord } from '../shared/illustrations.mjs';
import { searchKey } from '../shared/topics.mjs';
const assets = import.meta.glob('../assets/flashcards/*.svg', { eager: true, query: '?url', import: 'default' });
const source = id => assets[`../assets/flashcards/${id}.svg`];

export default function ReviewIllustration({ word, onChange }) {
  const section = useRef();
  const [library, setLibrary] = useState(false), [query, setQuery] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const suggested = useMemo(() => illustrationForWord(word, catalog.concepts), [word.word, word.meaning]);
  const image = word.illustration || suggested;
  const url = image?.kind === 'custom' ? image.dataUrl : image?.kind === 'builtin' ? source(image.id) : null;
  const options = catalog.concepts.filter(item => searchKey([item.label, ...item.words, ...item.meanings].join(' ')).includes(searchKey(query))).slice(0, 12);
  useEffect(() => { if (!word.illustration && suggested) onChange(word.id, suggested); }, [word.id, !!word.illustration, suggested?.id]);
  useEffect(() => { section.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }, [word.id]);
  const upload = async () => {
    setBusy(true); setError('');
    try { const chosen = await window.haru.chooseReviewImage(); if (chosen) { onChange(word.id, { ...chosen, alt: `Ảnh minh họa cho ${word.word}` }); setLibrary(false); } }
    catch (error) { setError(error.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')); }
    finally { setBusy(false); }
  };
  return <section ref={section} className="review-illustration" aria-label="Hình minh họa sau khi trả lời đúng"><div className="section-title-row"><div><span className="eyebrow">HÌNH ẢNH GHI NHỚ</span><h3 lang="ko">{word.word} <span>{word.meaning}</span></h3></div><div className="illustration-actions"><button className="text-button purple" disabled={busy} onClick={() => setLibrary(value => !value)}>Chọn hình</button><button className="secondary" disabled={busy} onClick={upload}><ImagePlus size={15} />{busy ? 'Đang đọc ảnh…' : 'Ảnh từ máy'}</button></div></div>
    {url ? <figure><div className={`illustration-frame ${image.kind === 'custom' ? 'personal' : ''}`}><img src={url} alt={image.alt} /></div><figcaption>{image.kind === 'builtin' ? <>Liên tưởng: {image.alt} · <button className="text-button" onClick={() => window.haru.imageCredits()}>OpenMoji · CC BY-SA 4.0</button></> : 'Ảnh riêng · Đã lưu cùng dữ liệu học'}</figcaption></figure> : <p className="field-help">{image?.kind === 'hidden' ? 'Bạn đã ẩn hình cho từ này.' : 'Chưa có hình khớp nghĩa của từ này. Chọn hình trong thư viện hoặc thêm ảnh từ máy để ghi nhớ theo cách của bạn.'}</p>}
    {word.context && <p className="illustration-context" lang="ko"><InlineKorean text={word.context} /></p>}
    {error && <p className="inline-error" role="alert">{error}</p>}
    {library && <div className="illustration-library"><div className="illustration-search"><Search size={15} /><input aria-label="Tìm hình minh họa" value={query} onChange={event => setQuery(event.target.value)} placeholder="Tìm: cơm, học, xe buýt, 사과…" /><button className="icon" aria-label="Đóng thư viện hình" onClick={() => setLibrary(false)}><X size={15} /></button></div><div>{options.map((item, index) => <button key={`${item.id}-${index}`} aria-label={item.label} onClick={() => { onChange(word.id, { kind: 'builtin', id: item.id, alt: item.label }); setLibrary(false); }}><img src={source(item.id)} alt={item.label} /><span>{item.label}</span></button>)}</div>{!options.length && <p className="field-help">Chưa có hình phù hợp. Bạn có thể chọn ảnh từ máy.</p>}</div>}
    <div className="illustration-footer"><span>Hình chỉ hiện sau khi trả lời đúng.</span>{url && <button className="text-button" onClick={() => onChange(word.id, { kind: 'hidden' })}>Ẩn hình này</button>}{suggested && (image?.kind !== 'builtin' || image?.id !== suggested.id) && <button className="text-button purple" onClick={() => onChange(word.id, suggested)}>Dùng hình gợi ý</button>}</div>
  </section>;
}
