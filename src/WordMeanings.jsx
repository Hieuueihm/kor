import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, LoaderCircle, Search } from 'lucide-react';
import { localWordMeanings } from '../shared/word-meanings.mjs';
import { getLocalCatalog as catalog } from './catalog-client.mjs';
export default function WordMeanings({ term, onChoose }) {
  const [items, setItems] = useState([]), [busy, setBusy] = useState(false), [error, setError] = useState(''), [remote, setRemote] = useState(false);
  const request = useRef(0);
  useEffect(() => {
    const revision = ++request.current;
    setItems([]); setError(''); setRemote(false);
    if (!/[가-힣]/u.test(term)) { setBusy(false); return; }
    setBusy(true);
    const timer = setTimeout(() => catalog().then(value => { if (revision === request.current) setItems(localWordMeanings(term, value)); }).catch(error => { if (revision === request.current) setError(error.message); }).finally(() => { if (revision === request.current) setBusy(false); }), 180);
    return () => { clearTimeout(timer); request.current++; };
  }, [term]);
  const online = async () => {
    const revision = ++request.current;
    setBusy(true); setError('');
    try {
      const result = await window.haru.lookupWord(term);
      if (revision === request.current) { setRemote(true); setItems(result.definitions.map(meaning => ({ meaning, headword: result.word, note: `${result.source} · ${result.url}` }))); }
    } catch (error) { if (revision === request.current) setError(error.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')); }
    finally { if (revision === request.current) setBusy(false); }
  };
  return <section className="word-meaning-picker" aria-label="Gợi ý nghĩa từ"><div className="section-title-row"><strong><BookOpen size={15} />{remote ? 'Nghĩa từ Wiktionary' : 'Gợi ý nghĩa ngoại tuyến'}</strong><button className="text-button purple" type="button" disabled={busy || !term.trim()} onClick={online}><Search size={13} />Tra thêm trực tuyến</button></div>{busy && <p className="field-help"><LoaderCircle size={13} className="spin" />Đang tìm nghĩa…</p>}{error && <p className="lookup-error" role="alert">{error}</p>}{!busy && !items.length && <p className="field-help">Chưa tìm thấy nghĩa phù hợp. Bạn có thể nhập nghĩa bên dưới hoặc tra thêm trực tuyến.</p>}<div className="meaning-options">{items.map((item, index) => <button type="button" key={index} onClick={() => onChoose(item)}><div><strong lang="ko">{item.headword}</strong>{item.reason && <small>{item.reason}</small>}<span>{item.meaning}</span>{item.definition && <p>{item.definition}</p>}</div><Check size={15} /></button>)}</div>{items.length > 0 && <p className="field-help">Chọn nghĩa đúng với câu đang học. {remote ? 'Nguồn: Wiktionary · CC BY-SA.' : 'Nguồn: NIKL · CC BY-SA 2.0 KR. Dạng từ điển gợi ý cần đối chiếu ngữ cảnh.'}</p>}</section>;
}
