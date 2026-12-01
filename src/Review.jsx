import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, CircleHelp, Layers, List, RotateCcw, Search, Volume2, Youtube } from 'lucide-react';
import { correctAnswer, normalize } from '../shared/core.mjs';
import { reviewExercise, wordClip, firstKoreanHint } from '../shared/review.mjs';
const ReviewIllustration = lazy(() => import('./ReviewIllustration.jsx'));
import InlineKorean from './InlineKorean.jsx';
import ExampleTranslation from './ExampleTranslation.jsx';

function ReviewWordList({ words, due, onPauseWords, onAddToDeck, onRemoveFromDeck }) {
  const [query, setQuery] = useState('');
  const [paused, setPaused] = useState(false);
  const [dueFilter, setDueFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('level');
  const [selected, setSelected] = useState(() => new Set());
  const selectAll = useRef(null);
  const dueIds = new Set(due.map(word => word.id));
  const pausedCount = words.filter(word => word.reviewPaused).length;
  const activeCount = words.length - pausedCount;
  const dueFilters = [
    ['all', 'Tất cả', activeCount],
    ['due', 'Đến hạn', due.length],
    ['upcoming', 'Chưa đến hạn', activeCount - due.length],
  ];
  const search = normalize(query);
  const matchesLevel = level => levelFilter === 'all' || (levelFilter === 'high' ? level >= 4 : level === Number(levelFilter));
  const matches = words.filter(word => !!word.reviewPaused === paused &&
    (paused || dueFilter === 'all' || dueIds.has(word.id) === (dueFilter === 'due')) &&
    matchesLevel(word.level) &&
    (normalize(word.word).includes(search) || normalize(word.meaning).includes(search)));
  if (sortOrder === 'level') matches.sort((a, b) => b.level - a.level);
  const visibleSelected = matches.filter(word => selected.has(word.id)).length;
  const allVisibleSelected = matches.length > 0 && visibleSelected === matches.length;
  const someVisibleSelected = visibleSelected > 0 && !allVisibleSelected;
  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = someVisibleSelected;
  }, [someVisibleSelected]);

  const showStatus = nextPaused => {
    if (nextPaused === paused) return;
    setPaused(nextPaused);
    setSelected(new Set());
  };
  const filterByDue = filter => {
    if (filter === dueFilter) return;
    setDueFilter(filter);
    setSelected(new Set());
  };
  const selectWords = (items, checked) => {
    setSelected(previous => {
      const next = new Set(previous);
      for (const word of items) {
        if (checked) next.add(word.id);
        else next.delete(word.id);
      }
      return next;
    });
  };
  const applySelection = () => {
    onPauseWords(selected, !paused);
    setSelected(new Set());
  };
  const applyOne = word => {
    onPauseWords(new Set([word.id]), !paused);
    selectWords([word], false);
  };

  return <section className="review-word-list panel" aria-labelledby="review-list-heading">
    <h2 id="review-list-heading">Danh sách từ ôn tập</h2>
    <p className="muted">Bỏ ôn những từ đã thuộc. Các từ này vẫn có trong Sổ từ vựng.</p>
    <div className="review-list-controls">
      <div className="tabs" aria-label="Trạng thái ôn tập">
        <button aria-pressed={!paused} className={!paused ? 'selected' : ''} onClick={() => showStatus(false)}>Đang ôn ({activeCount})</button>
        <button aria-pressed={paused} className={paused ? 'selected' : ''} onClick={() => showStatus(true)}>Đã bỏ ôn ({pausedCount})</button>
      </div>
      <div className="review-list-tools">
        <div className="search-field"><Search size={16} /><input aria-label="Tìm từ trong danh sách ôn tập" placeholder="Tìm từ hoặc nghĩa…" value={query} onChange={event => setQuery(event.target.value)} /></div>
        <label className="review-list-select">Sắp xếp
          <select value={sortOrder} onChange={event => setSortOrder(event.target.value)}>
            <option value="level">Mức cao trước</option>
            <option value="saved">Thứ tự trong sổ</option>
          </select>
        </label>
      </div>
    </div>
    <div className="review-list-filters">
      {!paused && <div className="review-due-filters" role="group" aria-label="Lọc theo hạn ôn">
        {dueFilters.map(([value, label, count]) => <button key={value} aria-pressed={dueFilter === value} onClick={() => filterByDue(value)}>
          {label} ({count})
        </button>)}
      </div>}
      <label className="review-list-select">Mức ghi nhớ
        <select value={levelFilter} onChange={event => { setLevelFilter(event.target.value); setSelected(new Set()); }}>
          <option value="all">Tất cả mức</option>
          <option value="high">Mức cao (4–6)</option>
          {[0, 1, 2, 3, 4, 5, 6].map(level => <option key={level} value={level}>Mức {level}</option>)}
        </select>
      </label>
    </div>
    <div className="review-list-selection">
      <label><input ref={selectAll} type="checkbox" disabled={!matches.length} checked={allVisibleSelected} onChange={event => selectWords(matches, event.target.checked)} />Chọn tất cả từ đang hiển thị</label>
      <div className="review-list-selection-actions">
        {selected.size > 0 && (onRemoveFromDeck
          ? <button className="secondary" onClick={() => { onRemoveFromDeck(selected); setSelected(new Set()); }}>Gỡ {selected.size} từ khỏi sổ</button>
          : <button className="secondary" onClick={() => onAddToDeck(selected)}>Thêm vào sổ ({selected.size})</button>)}
        {selected.size > 0 && <button className="text-button" onClick={() => setSelected(new Set())}>Bỏ chọn</button>}
        <button className="primary" disabled={!selected.size} onClick={applySelection}>
          {`${paused ? 'Ôn lại' : 'Bỏ ôn'}${selected.size ? ` ${selected.size}` : ''} từ đã chọn`}
        </button>
      </div>
    </div>
    {selected.size > visibleSelected && <p className="review-list-hidden-selection">{selected.size - visibleSelected} từ đã chọn nằm ngoài danh sách đang hiển thị.</p>}
    {matches.length ? <ul className="review-list-rows">
      {matches.map(word => <li key={word.id}>
        <label className="review-list-choice">
          <input type="checkbox" aria-label={`Chọn ${word.word}`} checked={selected.has(word.id)} onChange={event => selectWords([word], event.target.checked)} />
          <span className="review-list-word"><strong lang="ko">{word.word}</strong><span>{word.meaning}</span></span>
        </label>
        <div className="review-list-word-status">
          <span className="pill">Mức {word.level}/6</span>
          {!paused && <span className={`pill ${dueIds.has(word.id) ? 'due-pill' : ''}`}>{dueIds.has(word.id) ? 'Đến hạn ôn' : `Ôn ngày ${new Date(word.due).toLocaleDateString('vi-VN')}`}</span>}
        </div>
        <button className="secondary" aria-label={`${paused ? 'Ôn lại' : 'Bỏ ôn'} ${word.word}`} onClick={() => applyOne(word)}>
          {paused ? <RotateCcw size={15} /> : <Check size={15} />}{paused ? 'Ôn lại' : 'Bỏ ôn'}
        </button>
      </li>)}
    </ul> : <p className="review-list-empty" role="status">{search || levelFilter !== 'all' ? 'Không tìm thấy từ phù hợp.' : paused ? 'Chưa có từ nào được bỏ ôn.' : dueFilter === 'all' ? 'Không có từ nào trong lịch ôn.' : 'Không có từ trong nhóm này.'}</p>}
  </section>;
}

export default function Review({ due, scheduledDue, words, lessons, mode, onMode, onGrade, onPauseWords, onAddToDeck, onRemoveFromDeck, onListen, onClip, onHome, onIllustration, onExampleTranslation, practice = false, mixed = false }) {
  const [card, setCard] = useState(() => due[0] || null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [message, setMessage] = useState('');
  const [hintVisible, setHintVisible] = useState(false);
  const [showList, setShowList] = useState(false);
  const committed = useRef(false);
  const firstInput = useRef();
  const nextButton = useRef();
  const question = useMemo(() => card ? reviewExercise(card) : null, [card]);
  const cloze = mode === 'cloze' && !!question;
  const typing = mode === 'typing';
  const hint = typing && card ? firstKoreanHint(card.word) : '';
  const clip = card && wordClip(card, lessons);
  const exampleText = cloze ? question.text : card?.context || '';
  const current = words.find(word => word.id === card?.id) || card;
  const exampleTranslation = exampleText === current?.context ? current?.contextTranslation : current?.examples?.find(example => example.text === exampleText)?.translation;
  useEffect(() => { if (!card && due.length) setCard(due[0]); }, [card, due]);
  useEffect(() => { if (!showList) firstInput.current?.focus(); }, [card?.id, mode, showList]);
  useEffect(() => {
    if (!showList && result) nextButton.current?.focus();
  }, [result, showList]);
  const commit = remembered => {
    if (committed.current || !card) return;
    committed.current = true;
    setResult({ remembered }); setReviewed(count => count + 1);
    onGrade(card.id, remembered);
  };
  const check = event => {
    event.preventDefault();
    if (result) {
      next();
      return;
    }
    if (typing) {
      if (!answers[0]?.trim()) { setMessage('Nhập từ tiếng Hàn trước khi kiểm tra nhé.'); return; }
      setMessage('');
      commit(correctAnswer(answers[0], card.word));
      return;
    }
    if (question.blanks.some((_, index) => !answers[index]?.trim())) { setMessage('Điền đủ các ô trống trước khi kiểm tra nhé.'); return; }
    setMessage(''); commit(question.blanks.every((answer, index) => correctAnswer(answers[index], answer)));
  };
  const switchCard = nextCard => {
    setCard(nextCard || null);
    setHintVisible(false);
    setAnswers({}); setResult(null); setFlipped(false); setMessage(''); committed.current = false;
  };
  const next = () => switchCard(due.find(word => word.id !== card.id));
  const changeMode = value => {
    onMode(value);
    setHintVisible(false);
    setFlipped(false); setAnswers({}); setMessage('');
  };
  const pauseWords = (ids, paused) => {
    if (paused && ids.has(card?.id)) switchCard(due.find(word => !ids.has(word.id)));
    onPauseWords(ids, paused);
  };
  const removeFromDeck = ids => {
    if (ids.has(card?.id)) switchCard(due.find(word => !ids.has(word.id)));
    onRemoveFromDeck(ids);
  };
  const scheduled = words.filter(word => !word.reviewPaused);
  const nextDue = scheduled.reduce((earliest, word) => Math.min(earliest, word.due), Infinity);
  const revealHint = () => { setHintVisible(true); firstInput.current?.focus(); };
  const revealAnswer = () => commit(false);
  const canListen = !!card && (!(typing || cloze) || !!result);
  const listenWord = () => {
    onListen(card.word);
    if (result) nextButton.current?.focus();
  };
  return <div className="review-container" onKeyDownCapture={event => {
    if (!card || showList || event.nativeEvent.isComposing) return;
    if (!event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    let action;
    if (canListen && event.code === 'KeyL') action = listenWord;
    else if (!result && (typing || cloze) && event.code === 'KeyJ') action = revealAnswer;
    else if (!result && typing && hint && event.code === 'KeyH') action = revealHint;
    else return;
    event.preventDefault(); event.stopPropagation();
    if (!event.repeat) action();
  }}>
    <div className="review-summary">
      <span><Layers size={17} />{due.length} {mixed ? 'từ còn lại trong lượt trộn' : practice ? 'từ trong lượt luyện riêng' : 'từ đến hạn'}</span>
      <div className="review-summary-actions"><span>{reviewed} từ đã ôn trong phiên</span><button className="secondary" aria-expanded={showList} onClick={() => setShowList(value => !value)}>{showList ? <Layers size={16} /> : <List size={16} />}{showList ? 'Quay lại ôn thẻ' : 'Danh sách từ'}</button></div>
    </div>
    {showList ? <ReviewWordList words={words} due={scheduledDue} onPauseWords={pauseWords} onAddToDeck={onAddToDeck} onRemoveFromDeck={onRemoveFromDeck && removeFromDeck} /> : <>
    <div className="tabs review-modes" aria-label="Kiểu ôn tập">
      {[['cloze', 'Điền từ trong câu'], ['typing', 'Việt → Hàn'], ['flashcard', 'Lật thẻ']].map(([value, label]) =>
        <button key={value} className={mode === value ? 'selected' : ''} aria-pressed={mode === value} disabled={!!result} onClick={() => changeMode(value)}>{label}</button>)}
    </div>
    {card ? <>
      {cloze || typing ? <section className="cloze-card panel"><div className="eyebrow">{typing ? 'NHÌN NGHĨA VIỆT · NHỚ TỪ HÀN' : 'NHỚ TỪ QUA NGỮ CẢNH'}</div><h2>{card.meaning}</h2><p className="field-help">{typing ? 'Nhập từ hoặc cụm từ tiếng Hàn đã lưu.' : 'Điền đúng dạng từ trong câu, gồm cả trợ từ hoặc đuôi chia nếu có.'}</p>
        <form onSubmit={check} onKeyDown={event => {
          if (event.key === 'Enter' && (event.repeat || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) event.preventDefault();
        }}>
          {typing ? <label className="review-korean-answer">Đáp án tiếng Hàn
            <input ref={firstInput} lang="ko" value={answers[0] || ''} readOnly={!!result} maxLength={200}
              onChange={event => { setAnswers({ 0: event.target.value }); setMessage(''); }}
              autoComplete="off" spellCheck={false} placeholder="Nhập từ tiếng Hàn…" />
          </label> : <div className="review-sentence" lang="ko">{result ? <InlineKorean key={`answered-${card.id}`} text={question.text} /> : question.parts.map((part, index) => <React.Fragment key={index}><InlineKorean text={part} />{index < question.blanks.length && <input ref={index === 0 ? firstInput : undefined} aria-label={`Từ cần ôn ${index + 1}`} value={answers[index] || ''} onChange={event => { setAnswers(previous => ({ ...previous, [index]: event.target.value })); setMessage(''); }} autoComplete="off" spellCheck={false} placeholder="······" className="blank-input" />}</React.Fragment>)}</div>}
          {message && <p className="lookup-error" role="alert">{message}</p>}
          {typing && !result && hintVisible && <p className="review-letter-hint" role="status">Gợi ý{hint.endsWith('…') ? ' chữ đầu' : ' phụ âm đầu'} <strong lang="ko">{hint}</strong></p>}
          {!result && <div className="exercise-actions"><button className="primary" type="submit"><Check size={17} />Kiểm tra từ</button>{typing && hint && <button className="secondary" type="button" disabled={hintVisible} aria-keyshortcuts="Control+H" onClick={revealHint}>Gợi ý chữ đầu <kbd aria-hidden="true">Ctrl + H</kbd></button>}<button className="text-button" type="button" aria-keyshortcuts="Control+J" onClick={revealAnswer}>Xem đáp án <kbd aria-hidden="true">Ctrl + J</kbd></button></div>}
        </form>
        {result && <div className={`answer-feedback ${result.remembered ? 'success' : 'incorrect'}`} role="status">{result.remembered ? <CheckCircle2 size={19} /> : <CircleHelp size={19} />}<div><strong>{result.remembered ? 'Chính xác! Đã giãn lịch ôn.' : typing && answers[0]?.trim() ? 'Chưa đúng. Ôn lại sau 10 phút.' : 'Đã lưu để ôn lại sau 10 phút.'}</strong><span lang="ko">{card.word}{!result.remembered && Object.values(answers).some(Boolean) ? ` · Bạn đã điền: ${Object.values(answers).join(' / ')}` : ''}</span></div></div>}
        {typing && result && card.context && <p className="review-context-translation" lang="ko"><InlineKorean text={card.context} /></p>}
      </section> : <>
        {mode === 'cloze' && <p className="review-hint">Chưa tìm được dạng từ rõ ràng trong ví dụ. Ôn bằng lật thẻ cho từ này nhé.</p>}
        <section className={`flashcard ${flipped ? 'flipped' : ''}`}><button className="flashcard-face" disabled={!!result} onClick={() => setFlipped(value => !value)}><div className="eyebrow">{flipped ? 'NGHĨA TIẾNG VIỆT' : 'BẠN CÒN NHỚ TỪ NÀY CHỨ?'}</div><h2 lang={flipped ? 'vi' : 'ko'}>{flipped ? card.meaning : card.word}</h2><span><RotateCcw size={15} />Nhấn để {flipped ? 'xem từ tiếng Hàn' : 'lật thẻ, xem nghĩa'}</span></button>{card.context && <p lang="ko"><InlineKorean text={card.context} /></p>}{flipped && card.note && <p>{card.note}</p>}</section>
        {!result && flipped && <div className="review-actions"><button className="secondary" onClick={() => commit(false)}><RotateCcw size={17} />Chưa nhớ <small>Ôn lại sau 10 phút</small></button><button className="primary" onClick={() => commit(true)}><Check size={17} />Đã nhớ <small>Ôn tiếp sau {[1, 3, 7, 14, 30, 60, 60][card.level]} ngày</small></button></div>}
      </>}
      {result && exampleText && <ExampleTranslation key={`translation-${card.id}`} immediate text={exampleText} provided={exampleTranslation} source={current?.contextTranslationSource} onTranslated={value => onExampleTranslation?.(card.id, exampleText, value)} />}
      {result?.remembered && <Suspense fallback={<p className="field-help">Đang mở hình minh họa…</p>}><ReviewIllustration key={card.id} word={words.find(word => word.id === card.id) || card} onChange={onIllustration} /></Suspense>}
      <div className="review-media">{clip && <button className="secondary" onClick={() => onClip(clip, !result && (cloze || typing))}><Youtube size={17} />Nghe trong video</button>}{canListen && <button className="text-button audio-button" aria-keyshortcuts="Control+L" onClick={listenWord}><Volume2 size={18} />Nghe phát âm <kbd aria-hidden="true">Ctrl + L</kbd></button>}</div>
      {result ? <div className="review-next"><p>{result.remembered ? `Lần ôn tiếp theo sau ${[1, 3, 7, 14, 30, 60, 60][card.level]} ngày.` : 'Từ này sẽ xuất hiện lại sau 10 phút.'}</p><button ref={nextButton} className="primary" onClick={next} onKeyDown={event => { if (event.key === 'Enter' && (event.repeat || event.nativeEvent.isComposing)) event.preventDefault(); }}>Từ tiếp theo <ArrowRight size={17} /><kbd aria-hidden="true">Enter</kbd></button></div> : !cloze && !typing && !flipped && <p className="review-hint">Thử nhớ nghĩa trước khi lật thẻ nhé.</p>}
    </> : <section className="empty-state"><div className="empty-icon"><CheckCircle2 size={32} /></div>
      <h2>{scheduled.length ? 'Hôm nay bạn đã làm rất tốt.' : words.length ? 'Không có từ nào trong lịch ôn' : onRemoveFromDeck ? 'Sổ này chưa có từ' : 'Thêm từ mới để bắt đầu ôn tập'}</h2>
      <p>{scheduled.length ? `Bạn đã ôn ${reviewed} từ trong phiên. Lần ôn tới: ${new Date(nextDue).toLocaleString('vi-VN')}.` : words.length ? 'Mở Danh sách từ để đưa từ đã bỏ ôn trở lại.' : onRemoveFromDeck ? 'Bấm Thêm từ đã lưu để chọn từ cho sổ này.' : 'Những từ bạn lưu trong sổ sẽ trở thành thẻ ôn tập ở đây.'}</p>
      <button className="primary" onClick={onHome}>Về góc học tập <ArrowRight size={16} /></button>
    </section>}
    </>}
  </div>;
}
