const STORAGE_KEY = 'pc-comparator';
const L = (typeof PCLogic !== 'undefined') ? PCLogic : (typeof require !== 'undefined' ? require('./logic.js') : null);

let pcs = L.loadPcs(safeGet(STORAGE_KEY));

const form = document.getElementById('pc-form');
const list = document.getElementById('pc-list');
const empty = document.getElementById('empty');
const selectA = document.getElementById('select-a');
const selectB = document.getElementById('select-b');
const compareBtn = document.getElementById('compare-btn');
const result = document.getElementById('result');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const pc = L.createPc({
    name: data.get('name'),
    cpu: data.get('cpu'),
    gpu: data.get('gpu'),
    ram: data.get('ram'),
    storage: data.get('storage'),
    price: data.get('price'),
  });
  const v = L.validatePc(pc);
  if (!v.ok) {
    alert(v.errors.join('\n'));
    return;
  }
  pcs = L.addPc(pcs, pc);
  safeSet(STORAGE_KEY, L.savePcs(pcs));
  form.reset();
  render();
});

list.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove]');
  if (!btn) return;
  const id = btn.dataset.remove;
  pcs = L.removePc(pcs, id);
  safeSet(STORAGE_KEY, L.savePcs(pcs));
  render();
});

compareBtn.addEventListener('click', compare);

function safeGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch { /* ignore */ }
}

function render() {
  list.innerHTML = '';
  pcs.forEach((pc) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span><strong>${escapeHtml(pc.name)}</strong> — ${escapeHtml(pc.cpu)} / ${escapeHtml(pc.gpu)} — ${pc.ram}GB RAM — ${pc.storage}GB — ${L.formatPrice(pc.price)}</span>
      <button class="remove-btn" data-remove="${pc.id}">Remover</button>
    `;
    list.appendChild(li);
  });
  empty.style.display = pcs.length === 0 ? 'block' : 'none';
  populateSelects();
}

function populateSelects() {
  const options = pcs.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
  const placeholder = '<option value="">Selecione...</option>';
  selectA.innerHTML = placeholder + options;
  selectB.innerHTML = placeholder + options;
}

function compare() {
  const a = L.findPc(pcs, selectA.value);
  const b = L.findPc(pcs, selectB.value);
  if (!a || !b) {
    result.innerHTML = '<p class="muted">Selecione dois computadores.</p>';
    return;
  }
  if (a.id === b.id) {
    result.innerHTML = '<p class="muted">Selecione computadores diferentes.</p>';
    return;
  }
  const rows = L.compare(a, b);
  let html = '<table><thead><tr><th>Especificação</th><th>A</th><th>B</th></tr></thead><tbody>';
  rows.forEach((r) => {
    const ca = r.bestA ? 'best' : '';
    const cb = r.bestB ? 'best' : '';
    const va = r.label === 'Preço (R$)' ? L.formatPrice(r.a) : r.a;
    const vb = r.label === 'Preço (R$)' ? L.formatPrice(r.b) : r.b;
    html += `<tr><td>${escapeHtml(r.label)}</td><td class="${ca}">${escapeHtml(String(va))}</td><td class="${cb}">${escapeHtml(String(vb))}</td></tr>`;
  });
  html += '</tbody></table>';
  result.innerHTML = html;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

render();
