import React, { useState } from 'react';
import { BookOpen, Layers, Plus, Shuffle } from 'lucide-react';
import { normalize } from '../shared/core.mjs';

export function ReviewDeckBar({ decks, deck, mixDecks, activeCount, practicing, onSelect, onCreate, onAdd, onRename, onDelete, onPractice, onMix, onEndMix }) {
  return <section className="review-deck-bar panel" aria-label="Sổ từ flashcard">
    <div className="review-deck-header">
      <label><BookOpen size={17} />Sổ từ
        <select value={mixDecks.length ? '__mix' : deck?.id || ''} onChange={event => onSelect(event.target.value)}>
          <option value="">Tất cả từ</option>
          {decks.map(item => <option key={item.id} value={item.id}>{item.name} ({item.wordIds.length})</option>)}
          {mixDecks.length > 0 && <option value="__mix" disabled>{mixDecks.length} sổ đang trộn</option>}
        </select>
      </label>
      <div className="review-deck-buttons">
        {decks.length > 0 && <button className="secondary" onClick={onMix}><Shuffle size={16} />Ôn ngẫu nhiên</button>}
        <button className="secondary" onClick={onCreate}><Plus size={16} />Tạo sổ</button>
      </div>
    </div>
    {mixDecks.length > 0 && <div className="review-deck-actions">
      <p className="muted">{mixDecks.map(item => item.name).join(' · ')}</p>
      <button className="text-button" onClick={onEndMix}>Kết thúc lượt trộn</button>
    </div>}
    {deck && <div className="review-deck-actions">
      <button className="primary" onClick={onPractice} disabled={!activeCount && !practicing}><Layers size={16} />{practicing ? 'Ôn theo lịch' : 'Luyện cả sổ'}</button>
      <button className="secondary" onClick={onAdd}><Plus size={16} />Thêm từ đã lưu</button>
      <button className="text-button" onClick={onRename}>Đổi tên</button>
      <button className="text-button" onClick={onDelete}>Xóa sổ</button>
    </div>}
  </section>;
}

export function ReviewDeckMixForm({ decks, activeWords, due, initialIds, onClose, onStart }) {
  const [selected, setSelected] = useState(() => new Set(initialIds));
  const [onlyDue, setOnlyDue] = useState(false);
  const memberIds = new Set(decks.filter(deck => selected.has(deck.id)).flatMap(deck => deck.wordIds));
  const cards = (onlyDue ? due : activeWords).filter(word => memberIds.has(word.id));
  return <form onSubmit={event => {
    event.preventDefault();
    if (cards.length) onStart([...selected], cards.map(word => word.id));
  }}>
    <div className="review-deck-picker review-mix-picker">
      {decks.map(deck => <label key={deck.id}>
        <input type="checkbox" aria-label={`Chọn sổ ${deck.name}`} checked={selected.has(deck.id)} onChange={event => {
          const next = new Set(selected);
          if (event.target.checked) next.add(deck.id);
          else next.delete(deck.id);
          setSelected(next);
        }} />
        <strong>{deck.name}</strong><span>{deck.wordIds.length} từ</span>
      </label>)}
    </div>
    <label className="review-mix-due"><input type="checkbox" checked={onlyDue} onChange={event => setOnlyDue(event.target.checked)} />Chỉ ôn từ đến hạn</label>
    {selected.size > 0 && !cards.length && <p className="muted" role="status">Chưa có từ phù hợp trong các sổ đã chọn.</p>}
    <div className="modal-actions">
      <button className="secondary" type="button" onClick={onClose}>Hủy</button>
      <button className="primary" type="submit" disabled={!cards.length}>Bắt đầu ôn{cards.length ? ` (${cards.length} từ)` : ''}</button>
    </div>
  </form>;
}

export function ReviewDeckForm({ draft, decks, words, error, onClose, onSubmit }) {
  const [name, setName] = useState(draft.name || '');
  const [target, setTarget] = useState('');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(() => new Set());
  const picking = draft.type === 'pick';
  const assigning = draft.type === 'assign';
  const search = normalize(query);
  const pickable = picking ? words.filter(word =>
    normalize(word.word).includes(search) || normalize(word.meaning).includes(search)) : [];
  return <form onSubmit={event => {
    event.preventDefault();
    onSubmit({ name: name.trim(), target, picked });
  }}>
    {assigning && decks.length > 0 && <label>Sổ đích
      <select value={target} onChange={event => setTarget(event.target.value)}>
        <option value="">Tạo sổ mới</option>
        {decks.map(deck => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
      </select>
    </label>}
    {!picking && !target && <label>Tên sổ<input value={name} maxLength={80} onChange={event => setName(event.target.value)} placeholder="Ví dụ: Đồ ăn" required /></label>}
    {picking && <>
      <label>Tìm từ đã lưu<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Tìm từ hoặc nghĩa…" /></label>
      <div className="review-deck-picker">
        {pickable.map(word => <label key={word.id}>
          <input type="checkbox" aria-label={`Chọn thêm ${word.word}`} checked={picked.has(word.id)} onChange={event => {
            const next = new Set(picked);
            if (event.target.checked) next.add(word.id);
            else next.delete(word.id);
            setPicked(next);
          }} />
          <strong lang="ko">{word.word}</strong><span>{word.meaning}</span>
        </label>)}
        {!pickable.length && <p className="muted">{query.trim() ? 'Không tìm thấy từ phù hợp.' : 'Mọi từ đã lưu đều đã có trong sổ này.'}</p>}
      </div>
    </>}
    {error && <div className="inline-error" role="alert">{error}</div>}
    <div className="modal-actions">
      <button className="secondary" type="button" onClick={onClose}>Hủy</button>
      <button className="primary" type="submit" disabled={picking ? !picked.size : !target && !name.trim()}>
        {picking ? (picked.size ? `Thêm ${picked.size} từ` : 'Thêm từ') : target ? 'Thêm vào sổ' : draft.type === 'rename' ? 'Lưu tên' : 'Tạo sổ'}
      </button>
    </div>
  </form>;
}
