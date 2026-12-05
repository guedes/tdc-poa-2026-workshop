const STORAGE_KEY = 'pc-comparator';

let pcs = load();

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
  const pc = {
    id: crypto.randomUUID(),
    name: data.get('name').trim(),
    cpu: data.get('cpu').trim(),
    gpu: data.get('gpu').trim(),
    ram: Number(data.get('ram')),
    storage: Number(data.get('storage')),
    price: Number(data.get('price')),
  };
  pcs.push(pc);
  save();
  form.reset();
  render();
});

list.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove]');
  if (!btn) return;
  const id = btn.dataset.remove;
  pcs = pcs.filter((p) => p.id !== id);
  save();
  render();
});

compareBtn.addEventListener('click', compare);

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pcs));
}

function render() {
  list.innerHTML = '';
  pcs.forEach((pc) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span><strong>${escapeHtml(pc.name)}</strong> — ${escapeHtml(pc.cpu)} / ${escapeHtml(pc.gpu)} — ${pc.ram}GB RAM — ${pc.storage}GB — R$ ${pc.price.toFixed(2)}</span>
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
  const a = pcs.find((p) => p.id === selectA.value);
  const b = pcs.find((p) => p.id === selectB.value);
  if (!a || !b) {
    result.innerHTML = '<p class="muted">Selecione dois computadores.</p>';
    return;
  }
  if (a.id === b.id) {
    result.innerHTML = '<p class="muted">Selecione computadores diferentes.</p>';
    return;
  }

  const rows = [
    ['Nome', a.name, b.name, null],
    ['CPU', a.cpu, b.cpu, null],
    ['GPU', a.gpu, b.gpu, null],
    ['RAM (GB)', a.ram, b.ram, 'higher'],
    ['Storage (GB)', a.storage, b.storage, 'higher'],
    ['Preço (R$)', a.price.toFixed(2), b.price.toFixed(2), 'lower'],
  ];

  let html = '<table><thead><tr><th>Especificação</th><th>A</th><th>B</th></tr></thead><tbody>';
  rows.forEach(([label, va, vb, mode]) => {
    let classA = '';
    let classB = '';
    if (mode === 'higher') {
      if (a.ram !== b.ram && label.startsWith('RAM')) {
        classA = a.ram > b.ram ? 'best' : '';
        classB = b.ram > a.ram ? 'best' : '';
      }
      if (a.storage !== b.storage && label.startsWith('Storage')) {
        classA = a.storage > b.storage ? 'best' : '';
        classB = b.storage > a.storage ? 'best' : '';
      }
    }
    if (mode === 'lower') {
      classA = a.price < b.price ? 'best' : '';
      classB = b.price < a.price ? 'best' : '';
    }
    html += `<tr><td>${escapeHtml(label)}</td><td class="${classA}">${escapeHtml(String(va))}</td><td class="${classB}">${escapeHtml(String(vb))}</td></tr>`;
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
