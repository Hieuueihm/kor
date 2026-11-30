import React, { useEffect, useRef, useState } from 'react';
import { Search, Volume2, Bookmark, LoaderCircle, ArrowUpRight, Sparkles } from 'lucide-react';
import { normalize } from '../shared/core.mjs';
import { localWordMeanings } from '../shared/word-meanings.mjs';
import { getLocalCatalog } from './catalog-client.mjs';
export default function Dictionary({ term, words, configured, onLookup, onListen, onSave, initialProvider = 'naver', onProvider }) {
  const [input, setInput] = useState(term), [provider, setProvider] = useState(initialProvider);
  const [result, setResult] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const request = useRef(0);
  const openReference = async (source = provider, text = input) => {
    setProvider(source); onProvider?.(source); setError('');
    try { await window.haru.openReference(source, text.trim()); } catch (error) { setError(error.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')); }
  };
  useEffect(() => { if (term.trim()) openReference(initialProvider, term); return () => { request.current++; }; }, []);
  const saved = words.filter(word => normalize(word.word) === normalize(input));
  const saveLookup = async () => {
    const text = input.trim();
    const definition = result?.definitions[0];
    if (definition) {
      onSave(text, definition.meaning, definition.source);
      return;
    }
    const revision = ++request.current;
    setBusy(true);
    setError('');
    try {
      const exact = localWordMeanings(text, await getLocalCatalog()).find(entry => normalize(entry.headword) === normalize(text));
      if (revision !== request.current) return;
      if (exact) onSave(text, exact.meaning, exact.note);
      else await openReference(provider, text);
    } catch {
      if (revision === request.current) await openReference(provider, text);
    } finally {
      if (revision === request.current) setBusy(false);
    }
  };
  const extraLookup = async source => {
    const revision = ++request.current, text = input.trim(); setBusy(true); setError(''); setResult(null);
    try {
      let value;
      if (source === 'local') {
        const entries = localWordMeanings(text, await getLocalCatalog());
        value = { word: text, definitions: entries.map(entry => ({ meaning: entry.meaning, source: entry.note, headword: entry.headword })), source: 'NIKL ngoại tuyến' };
      } else if (source === 'wiki') {
        const found = await window.haru.lookupWord(text);
        value = { word: found.word, definitions: found.definitions.map(meaning => ({ meaning, source: `${found.source} · ${found.url}` })), source: 'Wiktionary tiếng Việt' };
      } else {
        const translated = await window.haru.translate([{ text, offset: 0, duration: 1 }]);
        value = { word: text, definitions: [{ meaning: translated[0].translation, source: 'Microsoft Translator · Dịch máy' }], source: 'Microsoft Translator · Dịch máy' };
      }
      if (revision === request.current) setResult(value);
    } catch (error) { if (revision === request.current) setError(error.message); }
    finally { if (revision === request.current) setBusy(false); }
  };
  return <section className="dictionary-page"><form className="dictionary-search" onSubmit={event => { event.preventDefault(); if (input.trim()) openReference(); }}><Search size={22} /><input aria-label="Từ cần tra" lang="ko" value={input} onChange={event => { setInput(event.target.value); request.current++; setBusy(false); setResult(null); }} placeholder="Nhập từ tiếng Hàn, ví dụ: 학교" maxLength={2000} /><select aria-label="Nguồn tra từ mặc định" value={provider} onChange={event => { setProvider(event.target.value); onProvider?.(event.target.value); }}><option value="naver">Naver</option><option value="papago">Papago</option></select><button className="primary" disabled={!input.trim()}>Tra nghĩa</button></form>
    <div className="reference-actions"><button className="secondary" disabled={!input.trim()} onClick={() => openReference('naver')}>Tra Naver Hàn–Việt <ArrowUpRight size={14} /></button><button className="secondary" disabled={!input.trim()} onClick={() => openReference('papago')}>Dịch trên Papago <ArrowUpRight size={14} /></button><button className="primary" disabled={busy || !input.trim()} onClick={saveLookup}><Bookmark size={15} />Lưu từ đang tra</button></div>
    <div className="dictionary-save-guide"><p>Trong cửa sổ Naver/Papago, bấm <b>Thêm vào sổ từ</b> để lấy nghĩa đang hiển thị. Kiểm tra hoặc sửa nghĩa rồi bấm <b>Lưu từ mới</b> để ôn flashcard.</p></div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    {saved.length > 0 && <section className="panel local-matches"><h3>Đã có trong sổ từ của bạn</h3>{saved.map(word => <div key={word.id}><strong lang="ko">{word.word}</strong><span>{word.meaning}</span><button className="icon" aria-label={`Nghe từ đã lưu ${word.word}`} onClick={() => onListen(word.word)}><Volume2 size={17} /></button></div>)}</section>}
    <details className="dictionary-extra"><summary>Nguồn tra bổ sung</summary><div className="reference-actions"><button className="secondary" disabled={busy || !input.trim()} onClick={() => extraLookup('local')}>Bộ từ ngoại tuyến</button><button className="secondary" disabled={busy || !input.trim()} onClick={() => extraLookup('wiki')}>Tra thêm bằng Wiktionary</button>{configured && <button className="secondary" disabled={busy || !input.trim()} onClick={() => extraLookup('microsoft')}><Sparkles size={15} />Microsoft Translator</button>}</div></details>
    {busy && <div className="busy-banner" role="status"><LoaderCircle size={17} className="spin" />Đang tra nghĩa…</div>}
    {result && <article className="panel dictionary-result"><div className="dictionary-word"><h2 lang="ko">{result.word}</h2><button className="secondary" onClick={() => onListen(result.word)}><Volume2 size={18} />Nghe phát âm</button></div>{result.definitions.length ? <ol>{result.definitions.map((entry, index) => <li key={index}><span>{entry.meaning}</span>{entry.headword && entry.headword !== result.word && <small lang="ko"> · {entry.headword}</small>}<button className="secondary" onClick={() => onSave(result.word, entry.meaning, entry.source)}><Bookmark size={15} />Lưu từ</button></li>)}</ol> : <p className="dictionary-missing">Chưa có nghĩa phù hợp trong nguồn bổ sung. Thử Naver hoặc Papago ở trên.</p>}<div className="dictionary-source">{result.source}</div></article>}
    {!term && !input && <div className="dictionary-start"><p>Tra nhanh:</p>{['학교', '사랑', '먹다', '친구'].map(word => <button className="secondary" key={word} onClick={() => onLookup(word)} lang="ko">{word}</button>)}</div>}
  </section>;
}
