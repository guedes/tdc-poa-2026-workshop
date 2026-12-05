'use strict';

// Constantes -----------------------------------------------------------------

const STORAGE_KEY = 'pc-comparator';
const MAX_SELECTED = 2;

const numberFormatter = new Intl.NumberFormat('pt-BR');
const priceFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

// Estado ---------------------------------------------------------------------

/** Estado atual da aplicação, carregado do localStorage na inicialização. */
let state = loadState();

/** Referências aos elementos da página, preenchidas em init(). */
const ui = {};

// Persistência ---------------------------------------------------------------

function emptyState() {
  return { computers: [], selectedIds: [] };
}

function isPositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isComputer(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.name === 'string' &&
    value.name.trim() !== '' &&
    typeof value.cpu === 'string' &&
    typeof value.gpu === 'string' &&
    isPositiveNumber(value.ram) &&
    isPositiveNumber(value.storage) &&
    isNonNegativeNumber(value.price)
  );
}

/**
 * Garante que o estado lido do localStorage tenha a forma esperada,
 * descartando registros inválidos e seleções que não apontam mais para um PC.
 */
function normalizeState(raw) {
  if (raw === null || typeof raw !== 'object' || !Array.isArray(raw.computers)) {
    return emptyState();
  }

  const computers = raw.computers.filter(isComputer);
  const ids = new Set(computers.map((computer) => computer.id));

  const selectedIds = [];
  if (Array.isArray(raw.selectedIds)) {
    for (const id of raw.selectedIds) {
      if (
        typeof id === 'string' &&
        ids.has(id) &&
        !selectedIds.includes(id) &&
        selectedIds.length < MAX_SELECTED
      ) {
        selectedIds.push(id);
      }
    }
  }

  return { computers, selectedIds };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return emptyState();
    }
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    return emptyState();
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    showStorageWarning();
  }
}

function showStorageWarning() {
  ui.storageWarning.textContent =
    'Não foi possível salvar os dados neste navegador. Os computadores cadastrados ' +
    'serão perdidos ao recarregar a página.';
  ui.storageWarning.hidden = false;
}

function saveAndRender() {
  saveState();
  render();
}

// Lógica pura ----------------------------------------------------------------

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `pc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function createComputer(data) {
  return {
    id: createId(),
    name: data.name,
    cpu: data.cpu,
    gpu: data.gpu,
    ram: data.ram,
    storage: data.storage,
    price: data.price,
  };
}

/**
 * Compara dois PCs e indica, para cada especificação com critério objetivo,
 * qual tem o melhor valor: 'a', 'b' ou 'tie' (empate).
 */
function compare(a, b) {
  return {
    ram: bestOf(a.ram, b.ram, 'max'),
    storage: bestOf(a.storage, b.storage, 'max'),
    price: bestOf(a.price, b.price, 'min'),
  };
}

function bestOf(valueA, valueB, mode) {
  if (valueA === valueB) {
    return 'tie';
  }
  const aWins = mode === 'max' ? valueA > valueB : valueA < valueB;
  return aWins ? 'a' : 'b';
}

function isBest(winner, side) {
  return winner === side || winner === 'tie';
}

function formatNumber(value) {
  return numberFormatter.format(value);
}

function formatPrice(value) {
  return priceFormatter.format(value);
}

// Renderização ---------------------------------------------------------------

/** Cria um elemento. Atributos com valor undefined, null ou false são ignorados. */
function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) {
      continue;
    }
    node.setAttribute(name, value === true ? '' : String(value));
  }
  for (const child of children) {
    if (child !== null && child !== undefined) {
      node.append(child);
    }
  }
  return node;
}

function render() {
  renderList();
  renderComparison();
}

function renderList() {
  const { computers, selectedIds } = state;
  const selectionFull = selectedIds.length >= MAX_SELECTED;

  ui.listEmpty.hidden = computers.length > 0;
  ui.listTable.hidden = computers.length === 0;

  ui.listBody.replaceChildren(
    ...computers.map((computer) =>
      renderListRow(computer, selectedIds.includes(computer.id), selectionFull),
    ),
  );
}

function renderListRow(computer, selected, selectionFull) {
  const checkbox = el('input', {
    type: 'checkbox',
    'data-id': computer.id,
    checked: selected,
    disabled: selectionFull && !selected,
    'aria-label': `Selecionar ${computer.name} para comparação`,
  });
  const removeButton = el(
    'button',
    {
      type: 'button',
      class: 'button button-danger',
      'data-action': 'remove',
      'data-id': computer.id,
      'aria-label': `Remover ${computer.name}`,
    },
    'Remover',
  );

  return el(
    'tr',
    { class: selected ? 'selected' : undefined },
    el('td', {}, checkbox),
    el('td', {}, computer.name),
    el('td', {}, computer.cpu),
    el('td', {}, computer.gpu),
    el('td', { class: 'num' }, formatNumber(computer.ram)),
    el('td', { class: 'num' }, formatNumber(computer.storage)),
    el('td', { class: 'num' }, formatPrice(computer.price)),
    el('td', {}, removeButton),
  );
}

function renderComparison() {
  const { computers, selectedIds } = state;
  const [pcA, pcB] = selectedIds.map((id) => computers.find((computer) => computer.id === id));

  if (pcA === undefined || pcB === undefined) {
    ui.compareTable.hidden = true;
    ui.compareStatus.textContent = comparisonHint(computers.length, selectedIds.length);
    return;
  }

  const winners = compare(pcA, pcB);

  ui.compareStatus.textContent = `Comparando ${pcA.name} com ${pcB.name}.`;
  ui.compareHead.replaceChildren(
    el('th', { scope: 'col' }, 'Especificação'),
    el('th', { scope: 'col', class: 'pc-name' }, pcA.name),
    el('th', { scope: 'col', class: 'pc-name' }, pcB.name),
  );
  ui.compareBody.replaceChildren(
    compareRow('CPU', pcA.cpu, pcB.cpu, null),
    compareRow('GPU', pcA.gpu, pcB.gpu, null),
    compareRow('RAM (GB)', formatNumber(pcA.ram), formatNumber(pcB.ram), winners.ram),
    compareRow(
      'Armazenamento (GB)',
      formatNumber(pcA.storage),
      formatNumber(pcB.storage),
      winners.storage,
    ),
    compareRow('Preço', formatPrice(pcA.price), formatPrice(pcB.price), winners.price),
  );
  ui.compareTable.hidden = false;
}

function comparisonHint(computerCount, selectedCount) {
  if (computerCount < MAX_SELECTED) {
    return `Cadastre pelo menos ${MAX_SELECTED} computadores para comparar.`;
  }
  if (selectedCount === 0) {
    return 'Selecione dois computadores na lista para comparar.';
  }
  return 'Selecione mais um computador para comparar.';
}

/** Uma linha da tabela comparativa; winner é 'a', 'b', 'tie' ou null. */
function compareRow(label, valueA, valueB, winner) {
  return el(
    'tr',
    {},
    el('th', { scope: 'row' }, label),
    compareCell(valueA, winner, 'a'),
    compareCell(valueB, winner, 'b'),
  );
}

function compareCell(value, winner, side) {
  const best = winner !== null && isBest(winner, side);
  return el(
    'td',
    { class: best ? 'best' : undefined },
    value,
    best ? el('span', { class: 'badge' }, 'Melhor valor') : null,
  );
}

// Eventos --------------------------------------------------------------------

function init() {
  ui.storageWarning = document.getElementById('storage-warning');
  ui.form = document.getElementById('pc-form');
  ui.listEmpty = document.getElementById('list-empty');
  ui.listTable = document.getElementById('pc-list');
  ui.listBody = document.getElementById('pc-list-body');
  ui.compareStatus = document.getElementById('compare-status');
  ui.compareTable = document.getElementById('compare-table');
  ui.compareHead = document.getElementById('compare-head');
  ui.compareBody = document.getElementById('compare-body');

  ui.form.addEventListener('submit', handleSubmit);
  ui.listBody.addEventListener('change', handleSelectionChange);
  ui.listBody.addEventListener('click', handleRemoveClick);

  render();
}

function handleSubmit(event) {
  event.preventDefault();
  if (!ui.form.reportValidity()) {
    return;
  }

  const data = readFormData(ui.form);
  if (data === null) {
    return;
  }

  state.computers.push(createComputer(data));
  saveAndRender();

  ui.form.reset();
  ui.form.elements.namedItem('name').focus();
}

/** Lê o formulário e devolve os dados normalizados, ou null se algo for inválido. */
function readFormData(form) {
  const formData = new FormData(form);
  const data = {
    name: String(formData.get('name') ?? '').trim(),
    cpu: String(formData.get('cpu') ?? '').trim(),
    gpu: String(formData.get('gpu') ?? '').trim(),
    ram: Number(formData.get('ram')),
    storage: Number(formData.get('storage')),
    price: Number(formData.get('price')),
  };

  const valid =
    data.name !== '' &&
    data.cpu !== '' &&
    data.gpu !== '' &&
    isPositiveNumber(data.ram) &&
    isPositiveNumber(data.storage) &&
    isNonNegativeNumber(data.price);

  return valid ? data : null;
}

function handleSelectionChange(event) {
  const checkbox = event.target.closest('input[type="checkbox"][data-id]');
  if (checkbox === null) {
    return;
  }

  const { id } = checkbox.dataset;
  if (checkbox.checked) {
    if (!state.selectedIds.includes(id) && state.selectedIds.length < MAX_SELECTED) {
      state.selectedIds.push(id);
    }
  } else {
    state.selectedIds = state.selectedIds.filter((selectedId) => selectedId !== id);
  }
  saveAndRender();
}

function handleRemoveClick(event) {
  const button = event.target.closest('button[data-action="remove"]');
  if (button === null) {
    return;
  }

  const computer = state.computers.find((item) => item.id === button.dataset.id);
  if (computer === undefined) {
    return;
  }
  if (!window.confirm(`Remover "${computer.name}"?`)) {
    return;
  }

  state.computers = state.computers.filter((item) => item.id !== computer.id);
  state.selectedIds = state.selectedIds.filter((id) => id !== computer.id);
  saveAndRender();
}

document.addEventListener('DOMContentLoaded', init);
