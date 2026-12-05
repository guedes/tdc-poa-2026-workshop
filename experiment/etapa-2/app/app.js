'use strict';

/* ============================================================================
   PC Comparator
   1. Estado e regras (sem DOM)
   2. Formatação
   3. Renderização (apenas lê o estado)
   4. Eventos e inicialização
   ============================================================================ */

/* ---------- 1. Estado e regras ---------- */

const CHAVE_STORAGE = 'pc-comparator';
const LIMITE_SELECAO = 2;

/**
 * @typedef {Object} Computador
 * @property {string} id
 * @property {string} name
 * @property {string} cpu
 * @property {string} gpu
 * @property {number} ramGb      GB, inteiro
 * @property {number} storageGb  GB, inteiro
 * @property {number} price      reais
 */

/** @type {Computador[]} */
let computadores = [];

/** Ids dos computadores marcados para comparação (no máximo LIMITE_SELECAO). Existe só em memória. */
let selecionados = new Set();

function gerarId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function ehComputadorValido(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id !== '' &&
    typeof item.name === 'string' &&
    typeof item.cpu === 'string' &&
    typeof item.gpu === 'string' &&
    Number.isInteger(item.ramGb) &&
    item.ramGb >= 1 &&
    Number.isInteger(item.storageGb) &&
    item.storageGb >= 1 &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    item.price > 0
  );
}

/** Lê a chave "pc-comparator"; dado ausente ou inválido vira lista vazia e itens malformados são ignorados. */
function carregarEstado() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    if (bruto === null) {
      return [];
    }
    const dados = JSON.parse(bruto);
    if (!Array.isArray(dados)) {
      return [];
    }
    return dados.filter(ehComputadorValido);
  } catch (erro) {
    return [];
  }
}

/** Grava o array JSON puro. Devolve false (sem lançar exceção) quando o navegador bloqueia a gravação. */
function salvarEstado() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(computadores));
    return true;
  } catch (erro) {
    return false;
  }
}

function adicionarComputador(dados) {
  const computador = {
    id: gerarId(),
    name: dados.name,
    cpu: dados.cpu,
    gpu: dados.gpu,
    ramGb: dados.ramGb,
    storageGb: dados.storageGb,
    price: dados.price,
  };
  computadores.push(computador);
  return computador;
}

/** Remove o computador e, se ele estiver selecionado, também o tira da seleção. */
function removerComputador(id) {
  computadores = computadores.filter(function (computador) {
    return computador.id !== id;
  });
  selecionados.delete(id);
}

/** Marca ou desmarca um computador. Com o limite atingido, um terceiro não é marcado (devolve false). */
function alternarSelecao(id) {
  if (selecionados.has(id)) {
    selecionados.delete(id);
    return true;
  }
  if (selecionados.size >= LIMITE_SELECAO) {
    return false;
  }
  selecionados.add(id);
  return true;
}

/** Computadores selecionados, na ordem da lista. */
function obterSelecionados() {
  return computadores.filter(function (computador) {
    return selecionados.has(computador.id);
  });
}

/** Direção do melhor valor por campo: vence o maior, exceto no preço. */
const DIRECAO_MELHOR = { ramGb: 'maior', storageGb: 'maior', price: 'menor' };

/**
 * Decide qual dos dois computadores tem o melhor valor em um campo.
 * @param {string} campo - 'ramGb', 'storageGb' ou 'price'
 * @param {Computador} a
 * @param {Computador} b
 * @returns {'a' | 'b' | 'empate' | null} null quando o campo não é comparável (Nome, CPU, GPU)
 */
function melhorValor(campo, a, b) {
  if (!(campo in DIRECAO_MELHOR)) {
    return null;
  }
  if (a[campo] === b[campo]) {
    return 'empate';
  }
  const aVence = DIRECAO_MELHOR[campo] === 'menor' ? a[campo] < b[campo] : a[campo] > b[campo];
  return aVence ? 'a' : 'b';
}

/* ---------- 2. Formatação ---------- */

const formatoBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatarGB(quantidade) {
  return quantidade + ' GB';
}

function formatarBRL(valor) {
  return formatoBRL.format(valor);
}

/* ---------- 3. Renderização ---------- */

let formulario;
let mensagemFormulario;
let dicaSelecao;
let lista;
let comparacao;
let campos;

const COLUNAS_LISTA = [
  { titulo: 'Comparar', classe: 'coluna-fixa' },
  { titulo: 'Nome', classe: 'coluna-texto' },
  { titulo: 'CPU', classe: 'coluna-texto' },
  { titulo: 'GPU', classe: 'coluna-texto' },
  { titulo: 'RAM', classe: 'coluna-fixa' },
  { titulo: 'Armazenamento', classe: 'coluna-fixa' },
  { titulo: 'Preço', classe: 'coluna-fixa' },
  { titulo: 'Ações', classe: 'coluna-fixa' },
];

const CAMPOS_COMPARACAO = [
  { chave: 'name', rotulo: 'Nome' },
  { chave: 'cpu', rotulo: 'CPU' },
  { chave: 'gpu', rotulo: 'GPU' },
  { chave: 'ramGb', rotulo: 'RAM', formatar: formatarGB },
  { chave: 'storageGb', rotulo: 'Armazenamento', formatar: formatarGB },
  { chave: 'price', rotulo: 'Preço', formatar: formatarBRL },
];

function criarElemento(tag, texto, classe) {
  const elemento = document.createElement(tag);
  if (texto !== undefined) {
    elemento.textContent = texto;
  }
  if (classe !== undefined) {
    elemento.className = classe;
  }
  return elemento;
}

function mostrarMensagem(texto, tipo) {
  mensagemFormulario.textContent = texto;
  mensagemFormulario.className = tipo === 'erro' ? 'mensagem mensagem-erro' : 'mensagem';
}

function renderizarTudo() {
  renderizarLista();
  renderizarComparacao();
}

function renderizarLista() {
  const foco = capturarFocoLista();
  const limiteAtingido = selecionados.size >= LIMITE_SELECAO;
  dicaSelecao.textContent = limiteAtingido ? 'Máximo de ' + LIMITE_SELECAO + ' computadores selecionados' : '';

  if (computadores.length === 0) {
    lista.replaceChildren(criarElemento('p', 'Nenhum computador cadastrado.', 'aviso-vazio'));
    return;
  }

  const cabecalho = document.createElement('thead');
  const linhaCabecalho = document.createElement('tr');
  COLUNAS_LISTA.forEach(function (coluna) {
    const th = criarElemento('th', coluna.titulo, coluna.classe);
    th.scope = 'col';
    linhaCabecalho.append(th);
  });
  cabecalho.append(linhaCabecalho);

  const corpo = document.createElement('tbody');
  computadores.forEach(function (computador) {
    corpo.append(criarLinhaLista(computador, limiteAtingido));
  });

  const tabela = document.createElement('table');
  tabela.append(criarElemento('caption', 'Especificações e preço, na ordem de cadastro'), cabecalho, corpo);
  lista.replaceChildren(tabela);
  restaurarFocoLista(foco);
}

function criarLinhaLista(computador, limiteAtingido) {
  const marcado = selecionados.has(computador.id);

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.dataset.id = computador.id;
  checkbox.checked = marcado;
  checkbox.disabled = limiteAtingido && !marcado;
  checkbox.setAttribute('aria-label', 'Comparar ' + computador.name);

  const botaoRemover = criarElemento('button', 'Remover', 'botao botao-secundario');
  botaoRemover.type = 'button';
  botaoRemover.dataset.id = computador.id;
  botaoRemover.setAttribute('aria-label', 'Remover ' + computador.name);

  const celulaCheckbox = criarElemento('td', undefined, 'coluna-fixa');
  celulaCheckbox.append(checkbox);
  const celulaAcoes = criarElemento('td', undefined, 'coluna-fixa');
  celulaAcoes.append(botaoRemover);

  const linha = document.createElement('tr');
  linha.append(
    celulaCheckbox,
    criarElemento('td', computador.name, 'coluna-texto'),
    criarElemento('td', computador.cpu, 'coluna-texto'),
    criarElemento('td', computador.gpu, 'coluna-texto'),
    criarElemento('td', formatarGB(computador.ramGb), 'coluna-fixa'),
    criarElemento('td', formatarGB(computador.storageGb), 'coluna-fixa'),
    criarElemento('td', formatarBRL(computador.price), 'coluna-fixa'),
    celulaAcoes
  );
  return linha;
}

/** Lembra onde estava o foco dentro da lista para devolvê-lo depois da re-renderização. */
function capturarFocoLista() {
  const ativo = document.activeElement;
  if (!ativo || !lista.contains(ativo)) {
    return null;
  }
  if (ativo.matches('input[type="checkbox"]')) {
    return { tipo: 'checkbox', id: ativo.dataset.id };
  }
  if (ativo.matches('button[data-id]')) {
    const linha = ativo.closest('tr');
    return { tipo: 'botao', indice: Array.prototype.indexOf.call(linha.parentNode.children, linha) };
  }
  return null;
}

function restaurarFocoLista(foco) {
  if (!foco) {
    return;
  }
  let alvo = null;
  if (foco.tipo === 'checkbox') {
    alvo = Array.prototype.find.call(lista.querySelectorAll('input[type="checkbox"]'), function (checkbox) {
      return checkbox.dataset.id === foco.id;
    });
  } else {
    const botoes = lista.querySelectorAll('button[data-id]');
    if (botoes.length > 0) {
      alvo = botoes[Math.min(foco.indice, botoes.length - 1)];
    }
  }
  if (alvo) {
    alvo.focus();
  }
}

function renderizarComparacao() {
  const escolhidos = obterSelecionados();

  if (escolhidos.length !== 2) {
    const aviso = criarElemento(
      'p',
      'Selecione 2 computadores para comparar (' + escolhidos.length + ' de 2).',
      'aviso-vazio'
    );
    comparacao.replaceChildren(aviso);
    return;
  }

  const primeiro = escolhidos[0];
  const segundo = escolhidos[1];

  const cabecalho = document.createElement('thead');
  const linhaCabecalho = document.createElement('tr');
  ['Especificação', primeiro.name, segundo.name].forEach(function (titulo) {
    const th = criarElemento('th', titulo);
    th.scope = 'col';
    linhaCabecalho.append(th);
  });
  cabecalho.append(linhaCabecalho);

  const corpo = document.createElement('tbody');
  CAMPOS_COMPARACAO.forEach(function (campo) {
    // null para Nome, CPU e GPU: sem comparação, essas linhas nunca recebem destaque.
    const vencedor = melhorValor(campo.chave, primeiro, segundo);
    const valorDe = function (computador) {
      return campo.formatar ? campo.formatar(computador[campo.chave]) : computador[campo.chave];
    };

    const th = criarElemento('th', campo.rotulo);
    th.scope = 'row';
    const linha = document.createElement('tr');
    linha.append(
      th,
      criarCelulaValor(valorDe(primeiro), vencedor === 'a' || vencedor === 'empate'),
      criarCelulaValor(valorDe(segundo), vencedor === 'b' || vencedor === 'empate')
    );
    corpo.append(linha);
  });

  const tabela = document.createElement('table');
  tabela.append(
    criarElemento('caption', 'Comparação entre ' + primeiro.name + ' e ' + segundo.name),
    cabecalho,
    corpo
  );
  comparacao.replaceChildren(tabela);
}

/** Célula de valor; quando destacada, recebe a classe e o rótulo "Melhor" (o destaque não depende só de cor). */
function criarCelulaValor(valor, destacada) {
  const celula = criarElemento('td', valor);
  if (destacada) {
    celula.classList.add('melhor');
    celula.append(' ', criarElemento('span', 'Melhor', 'rotulo-melhor'));
  }
  return celula;
}

/* ---------- 4. Eventos e inicialização ---------- */

function lerFormulario() {
  return {
    name: campos.name.value.trim(),
    cpu: campos.cpu.value.trim(),
    gpu: campos.gpu.value.trim(),
    ramGb: Number(campos.ramGb.value),
    storageGb: Number(campos.storageGb.value),
    price: Number(campos.price.value),
  };
}

/** Só é chamado quando o formulário já passou pela validação nativa do navegador. */
function aoSubmeter(evento) {
  evento.preventDefault();
  adicionarComputador(lerFormulario());
  formulario.reset();

  if (salvarEstado()) {
    mostrarMensagem('Computador cadastrado.');
  } else {
    mostrarMensagem(
      'Não foi possível salvar no navegador. O computador foi adicionado à lista, mas será perdido ao recarregar a página.',
      'erro'
    );
  }

  renderizarTudo();
  campos.name.focus();
}

function aoMudarSelecao(evento) {
  if (!evento.target.matches('input[type="checkbox"]')) {
    return;
  }
  alternarSelecao(evento.target.dataset.id);
  renderizarTudo();
}

function aoClicarNaLista(evento) {
  const botao = evento.target.closest('button[data-id]');
  if (!botao) {
    return;
  }
  const computador = computadores.find(function (item) {
    return item.id === botao.dataset.id;
  });
  if (!computador) {
    return;
  }
  if (!window.confirm('Remover o computador "' + computador.name + '"?')) {
    return;
  }

  removerComputador(computador.id);
  if (salvarEstado()) {
    mostrarMensagem('');
  } else {
    mostrarMensagem(
      'Não foi possível salvar no navegador. A remoção será desfeita ao recarregar a página.',
      'erro'
    );
  }
  renderizarTudo();
}

function iniciar() {
  formulario = document.getElementById('formulario-cadastro');
  mensagemFormulario = document.getElementById('mensagem-formulario');
  dicaSelecao = document.getElementById('dica-selecao');
  lista = document.getElementById('lista');
  comparacao = document.getElementById('comparacao');
  campos = {
    name: document.getElementById('campo-nome'),
    cpu: document.getElementById('campo-cpu'),
    gpu: document.getElementById('campo-gpu'),
    ramGb: document.getElementById('campo-ram'),
    storageGb: document.getElementById('campo-armazenamento'),
    price: document.getElementById('campo-preco'),
  };

  computadores = carregarEstado();

  formulario.addEventListener('submit', aoSubmeter);
  lista.addEventListener('change', aoMudarSelecao);
  lista.addEventListener('click', aoClicarNaLista);

  renderizarTudo();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar);
} else {
  iniciar();
}
