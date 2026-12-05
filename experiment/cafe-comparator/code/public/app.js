const state = { cafes: [], selected: [] };

const cafesEl = document.getElementById('cafes');
const compEl = document.getElementById('comparacao');

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function formatPrice(v) {
  return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatRating(v) {
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

async function loadCafes() {
  const res = await fetch('/api/cafes');
  state.cafes = await res.json();
  renderList();
}

function renderList() {
  cafesEl.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'cafe-grid';
  state.cafes.forEach((cafe) => {
    const card = document.createElement('label');
    card.className = 'cafe-card';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = cafe.id;
    cb.addEventListener('change', () => toggleSelect(cafe.id, cb.checked));
    const info = document.createElement('div');
    info.innerHTML =
      '<strong>' + escapeHtml(cafe.nome) + '</strong>' +
      '<div class="estilo">' + escapeHtml(cafe.estilo) + '</div>' +
      '<div class="meta">Nota: ' + formatRating(cafe.nota) + ' · ' + formatPrice(cafe.preco) + '</div>';
    card.appendChild(cb);
    card.appendChild(info);
    grid.appendChild(card);
  });
  cafesEl.appendChild(grid);
  updateCheckboxStates();
}

function toggleSelect(id, checked) {
  if (checked) {
    if (state.selected.length >= 2) return;
    state.selected.push(id);
  } else {
    state.selected = state.selected.filter((x) => x !== id);
  }
  updateCheckboxStates();
  renderComparison();
}

function updateCheckboxStates() {
  const count = state.selected.length;
  document.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    const id = Number(cb.value);
    const isSelected = state.selected.includes(id);
    cb.disabled = !isSelected && count >= 2;
  });
}

async function renderComparison() {
  if (state.selected.length !== 2) {
    compEl.innerHTML = '<p class="placeholder">Selecione 2 cafés para comparar.</p>';
    return;
  }
  const [a, b] = await Promise.all(
    state.selected.map((id) => fetch('/api/cafes/' + id).then((r) => r.json()))
  );

  const ratingBest = a.nota > b.nota ? 'a' : (b.nota > a.nota ? 'b' : 'both');
  const priceBest = a.preco < b.preco ? 'a' : (b.preco < a.preco ? 'b' : 'both');

  const rows = [
    { label: 'Nome', a: escapeHtml(a.nome), b: escapeHtml(b.nome) },
    { label: 'Estilo', a: escapeHtml(a.estilo), b: escapeHtml(b.estilo) },
    { label: 'Nota', a: formatRating(a.nota), b: formatRating(b.nota), best: ratingBest },
    { label: 'Preço', a: formatPrice(a.preco), b: formatPrice(b.preco), best: priceBest },
    { label: 'Descrição', a: escapeHtml(a.descricao), b: escapeHtml(b.descricao) }
  ];

  let html = '<table class="compare-table"><thead><tr><th>Especificação</th><th>' +
    escapeHtml(a.nome) + '</th><th>' + escapeHtml(b.nome) + '</th></tr></thead><tbody>';
  rows.forEach((row) => {
    const aBest = !!row.best && (row.best === 'a' || row.best === 'both');
    const bBest = !!row.best && (row.best === 'b' || row.best === 'both');
    const badge = '<span class="best">Melhor</span> ';
    const cellA = (aBest ? badge : '') + row.a;
    const cellB = (bBest ? badge : '') + row.b;
    const clsA = aBest ? 'best-cell' : '';
    const clsB = bBest ? 'best-cell' : '';
    html += '<tr><th>' + row.label + '</th><td class="' + clsA + '">' + cellA +
      '</td><td class="' + clsB + '">' + cellB + '</td></tr>';
  });
  html += '</tbody></table>';
  compEl.innerHTML = html;
}

loadCafes();
