const query = document.getElementById('query'), provider = document.getElementById('provider'), word = document.getElementById('word'), meaning = document.getElementById('meaning'), error = document.getElementById('error');
let last = {};
function update(state) {
  const changed = state.provider !== last.provider || state.query !== last.query;
  if (changed) { provider.value = state.provider; query.value = state.query; }
  if (changed || state.word !== last.word) word.value = state.word;
  if (changed || state.meaning !== last.meaning) meaning.value = state.meaning;
  error.textContent = state.error || ''; document.getElementById('source').textContent = state.url || '';
  last = state;
}
async function run(action) { error.textContent = ''; try { await action(); } catch (failure) { error.textContent = failure.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, ''); } }
window.referenceView.onState(update);
run(async () => update(await window.referenceView.state()));
document.getElementById('lookup-form').addEventListener('submit', event => { event.preventDefault(); run(() => window.referenceView.search(provider.value, query.value)); });
provider.addEventListener('change', () => run(() => window.referenceView.search(provider.value, query.value)));
document.getElementById('back').addEventListener('click', () => run(() => window.referenceView.back()));
document.getElementById('selection').addEventListener('click', () => run(async () => { const text = await window.referenceView.selection(); if (!text) throw new Error('Bôi đen phần nghĩa ở trang bên dưới trước khi lấy.'); meaning.value = text; }));
const take = document.getElementById('take');
take.addEventListener('click', () => run(async () => {
  take.disabled = word.disabled = meaning.disabled = true;
  take.textContent = 'Đang lấy nghĩa…';
  try {
    await window.referenceView.take({ word: word.value, meaning: meaning.value });
  } finally {
    take.textContent = 'Thêm vào sổ từ';
    take.disabled = word.disabled = meaning.disabled = false;
  }
}));
