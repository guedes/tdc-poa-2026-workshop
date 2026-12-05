const STORAGE_KEY = 'pc-comparator';

function validateComputer(input) {
  const errors = [];
  const fieldErrors = {};

  const name = (input && input.name != null ? String(input.name) : '').trim();
  const cpu = (input && input.cpu != null ? String(input.cpu) : '').trim();
  const gpu = (input && input.gpu != null ? String(input.gpu) : '').trim();

  if (!name) { errors.push('Nome é obrigatório.'); fieldErrors.name = 'Nome é obrigatório.'; }
  if (!cpu) { errors.push('CPU é obrigatória.'); fieldErrors.cpu = 'CPU é obrigatória.'; }
  if (!gpu) { errors.push('GPU é obrigatória.'); fieldErrors.gpu = 'GPU é obrigatória.'; }

  const ramRaw = input && input.ram != null ? String(input.ram).trim() : '';
  const ram = Number(ramRaw);
  if (ramRaw === '' || !Number.isInteger(ram) || ram <= 0) {
    errors.push('RAM deve ser um inteiro positivo (GB).');
    fieldErrors.ram = 'RAM deve ser um inteiro positivo (GB).';
  }

  const storageRaw = input && input.storage != null ? String(input.storage).trim() : '';
  const storage = Number(storageRaw);
  if (storageRaw === '' || !Number.isInteger(storage) || storage <= 0) {
    errors.push('Armazenamento deve ser um inteiro positivo (GB).');
    fieldErrors.storage = 'Armazenamento deve ser um inteiro positivo (GB).';
  }

  const priceRaw = input && input.price != null ? String(input.price).trim() : '';
  const price = Number(priceRaw);
  if (priceRaw === '' || !Number.isFinite(price) || price <= 0) {
    errors.push('Preço deve ser um número positivo.');
    fieldErrors.price = 'Preço deve ser um número positivo.';
  }

  if (errors.length > 0) {
    return { ok: false, errors, data: null, fieldErrors };
  }

  return {
    ok: true,
    errors: [],
    data: { name, cpu, gpu, ram, storage, price },
    fieldErrors: {}
  };
}

function bestInSpec(spec, a, b) {
  if (!a || !b) return null;
  const va = a[spec];
  const vb = b[spec];
  if (spec === 'price') {
    if (va < vb) return 'a';
    if (vb < va) return 'b';
    return 'both';
  }
  if (va > vb) return 'a';
  if (vb > va) return 'b';
  return 'both';
}

function loadComputers(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.computers)) return [];
    return parsed.computers;
  } catch (e) {
    return [];
  }
}

function saveComputers(storage, list) {
  storage.setItem(STORAGE_KEY, JSON.stringify({ computers: list }));
}

function formatPrice(n) {
  return 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function nowIso() {
  return new Date().toISOString();
}

// ---------- DOM (browser only) ----------
let computers = [];
let selectedA = null;
let selectedB = null;
let msgTimer = null;

function persist() {
  saveComputers(localStorage, computers);
}

function showMsg(text, type) {
  const msg = document.getElementById('msg');
  if (!msg) return;
  msg.textContent = text;
  msg.className = 'msg ' + (type || '');
  if (msgTimer) clearTimeout(msgTimer);
  msgTimer = setTimeout(function () {
    msg.textContent = '';
    msg.className = 'msg';
  }, 3000);
}

function renderList() {
  const lista = document.getElementById('lista');
  const listaVazia = document.getElementById('lista-vazia');
  if (!lista || !listaVazia) return;
  lista.innerHTML = '';
  if (computers.length === 0) {
    listaVazia.classList.remove('hidden');
    return;
  }
  listaVazia.classList.add('hidden');
  const sorted = computers.slice().sort(function (a, b) {
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  for (const c of sorted) {
    const li = document.createElement('li');
    li.className = 'item';

    const info = document.createElement('div');
    info.className = 'item-info';

    const nameEl = document.createElement('div');
    nameEl.className = 'item-name';
    nameEl.textContent = c.name;

    const specs = document.createElement('div');
    specs.className = 'item-specs';
    specs.textContent = c.cpu + ' • ' + c.gpu + ' • ' + c.ram + ' GB • ' + c.storage + ' GB • ' + formatPrice(c.price);

    info.appendChild(nameEl);
    info.appendChild(specs);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-remove';
    btn.textContent = 'Remover';
    btn.addEventListener('click', function () { removeComputer(c.id); });

    li.appendChild(info);
    li.appendChild(btn);
    lista.appendChild(li);
  }
}

function populateSelects() {
  const selectA = document.getElementById('select-a');
  const selectB = document.getElementById('select-b');
  if (!selectA || !selectB) return;

  const valA = selectA.value;
  const valB = selectB.value;

  selectA.innerHTML = '<option value="">Selecione...</option>';
  selectB.innerHTML = '<option value="">Selecione...</option>';

  for (const c of computers) {
    if (c.id !== selectedB) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      selectA.appendChild(opt);
    }
    if (c.id !== selectedA) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      selectB.appendChild(opt);
    }
  }

  if (valA && computers.some(function (c) { return c.id === valA; }) && valA !== selectedB) {
    selectA.value = valA;
  } else {
    selectA.value = selectedA || '';
  }
  if (valB && computers.some(function (c) { return c.id === valB; }) && valB !== selectedA) {
    selectB.value = valB;
  } else {
    selectB.value = selectedB || '';
  }
}

function renderComparison() {
  const placeholder = document.getElementById('comp-placeholder');
  const tableWrap = document.getElementById('comp-table-wrap');
  const thA = document.getElementById('th-a');
  const thB = document.getElementById('th-b');
  const compBody = document.getElementById('comp-body');
  if (!placeholder || !tableWrap || !thA || !thB || !compBody) return;

  const a = computers.find(function (c) { return c.id === selectedA; });
  const b = computers.find(function (c) { return c.id === selectedB; });

  if (!a || !b) {
    placeholder.classList.remove('hidden');
    tableWrap.classList.add('hidden');
    return;
  }

  placeholder.classList.add('hidden');
  tableWrap.classList.remove('hidden');
  thA.textContent = a.name;
  thB.textContent = b.name;

  const rows = [
    { label: 'CPU', key: 'cpu', highlight: false },
    { label: 'GPU', key: 'gpu', highlight: false },
    { label: 'RAM (GB)', key: 'ram', highlight: true, spec: 'ram' },
    { label: 'Armazenamento (GB)', key: 'storage', highlight: true, spec: 'storage' },
    { label: 'Preço', key: 'price', highlight: true, spec: 'price', format: formatPrice }
  ];

  compBody.innerHTML = '';
  for (const r of rows) {
    const tr = document.createElement('tr');

    const tdLabel = document.createElement('td');
    tdLabel.textContent = r.label;
    tr.appendChild(tdLabel);

    const tdA = document.createElement('td');
    const tdB = document.createElement('td');
    const valA = r.format ? r.format(a[r.key]) : a[r.key];
    const valB = r.format ? r.format(b[r.key]) : b[r.key];
    tdA.textContent = valA;
    tdB.textContent = valB;
    tdA.dataset.label = a.name;
    tdB.dataset.label = b.name;

    if (r.highlight) {
      const winner = bestInSpec(r.spec, a, b);
      if (winner === 'a' || winner === 'both') {
        tdA.classList.add('best');
        const span = document.createElement('span');
        span.className = 'check';
        span.textContent = ' ✓';
        tdA.appendChild(span);
      }
      if (winner === 'b' || winner === 'both') {
        tdB.classList.add('best');
        const span = document.createElement('span');
        span.className = 'check';
        span.textContent = ' ✓';
        tdB.appendChild(span);
      }
    }

    tr.appendChild(tdA);
    tr.appendChild(tdB);
    compBody.appendChild(tr);
  }
}

function renderAll() {
  renderList();
  populateSelects();
  renderComparison();
}

function removeComputer(id) {
  const c = computers.find(function (x) { return x.id === id; });
  if (!c) return;
  if (!confirm('Remover "' + c.name + '"?')) return;
  computers = computers.filter(function (x) { return x.id !== id; });
  if (selectedA === id) { selectedA = null; }
  if (selectedB === id) { selectedB = null; }
  persist();
  renderAll();
}

function onSubmit(e) {
  e.preventDefault();
  const fields = {
    name: document.getElementById('name'),
    cpu: document.getElementById('cpu'),
    gpu: document.getElementById('gpu'),
    ram: document.getElementById('ram'),
    storage: document.getElementById('storage'),
    price: document.getElementById('price')
  };

  for (const k in fields) {
    fields[k].classList.remove('invalid');
  }

  const input = {
    name: fields.name.value,
    cpu: fields.cpu.value,
    gpu: fields.gpu.value,
    ram: fields.ram.value,
    storage: fields.storage.value,
    price: fields.price.value
  };

  const result = validateComputer(input);
  if (!result.ok) {
    for (const k in result.fieldErrors) {
      if (fields[k]) fields[k].classList.add('invalid');
    }
    showMsg(result.errors.join(' '), 'error');
    return;
  }

  const computer = {
    id: createId(),
    name: result.data.name,
    cpu: result.data.cpu,
    gpu: result.data.gpu,
    ram: result.data.ram,
    storage: result.data.storage,
    price: result.data.price,
    createdAt: nowIso()
  };

  computers.push(computer);
  persist();
  document.getElementById('form-cadastro').reset();
  showMsg('Computador cadastrado com sucesso.', 'success');
  renderAll();
  fields.name.focus();
}

function init() {
  computers = loadComputers(localStorage);

  const form = document.getElementById('form-cadastro');
  if (form) form.addEventListener('submit', onSubmit);

  const selectA = document.getElementById('select-a');
  const selectB = document.getElementById('select-b');
  if (selectA) {
    selectA.addEventListener('change', function () {
      selectedA = selectA.value || null;
      if (selectedA && selectedA === selectedB) {
        selectedB = null;
        if (selectB) selectB.value = '';
      }
      renderAll();
    });
  }
  if (selectB) {
    selectB.addEventListener('change', function () {
      selectedB = selectB.value || null;
      if (selectedB && selectedB === selectedA) {
        selectedA = null;
        if (selectA) selectA.value = '';
      }
      renderAll();
    });
  }

  renderAll();
  const nameField = document.getElementById('name');
  if (nameField) nameField.focus();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    validateComputer: validateComputer,
    bestInSpec: bestInSpec,
    loadComputers: loadComputers,
    saveComputers: saveComputers,
    formatPrice: formatPrice,
    STORAGE_KEY: STORAGE_KEY
  };
}