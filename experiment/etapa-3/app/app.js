'use strict';

(function () {
  const CHAVE_STORAGE = 'pc-comparator';
  const MAX_SELECIONADOS = 2;

  const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  const formatadorNumero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2,
  });

  // Especificações exibidas na tabela comparativa.
  // `melhor` define o critério de destaque: 'maior' ou 'menor'.
  const ESPECIFICACOES = [
    { chave: 'cpu', rotulo: 'CPU', formatar: (valor) => valor },
    { chave: 'gpu', rotulo: 'GPU', formatar: (valor) => valor },
    { chave: 'ram', rotulo: 'RAM', formatar: formatarGB, melhor: 'maior' },
    { chave: 'armazenamento', rotulo: 'Armazenamento', formatar: formatarGB, melhor: 'maior' },
    { chave: 'preco', rotulo: 'Preço', formatar: (valor) => formatadorMoeda.format(valor), melhor: 'menor' },
  ];

  const form = document.getElementById('form-computador');
  const campos = {
    nome: document.getElementById('campo-nome'),
    cpu: document.getElementById('campo-cpu'),
    gpu: document.getElementById('campo-gpu'),
    ram: document.getElementById('campo-ram'),
    armazenamento: document.getElementById('campo-armazenamento'),
    preco: document.getElementById('campo-preco'),
  };
  const lista = document.getElementById('lista-computadores');
  const listaVazia = document.getElementById('lista-vazia');
  const contador = document.getElementById('contador-lista');
  const comparacao = document.getElementById('comparacao');
  const comparacaoVazia = document.getElementById('comparacao-vazia');
  const comparacaoNomeA = document.getElementById('comparacao-nome-a');
  const comparacaoNomeB = document.getElementById('comparacao-nome-b');
  const comparacaoCorpo = document.getElementById('comparacao-corpo');
  const mensagem = document.getElementById('mensagem');

  let computadores = [];
  let selecionados = [];

  // ------------------------------------------------------------------
  // Persistência
  // ------------------------------------------------------------------

  function carregar() {
    let bruto;
    try {
      bruto = window.localStorage.getItem(CHAVE_STORAGE);
    } catch (erro) {
      console.warn('Não foi possível acessar o localStorage:', erro);
      return {
        lista: [],
        aviso: 'Não foi possível acessar o armazenamento do navegador. Os cadastros não serão salvos.',
      };
    }

    if (!bruto) return { lista: [], aviso: '' };

    try {
      return normalizarLista(JSON.parse(bruto));
    } catch (erro) {
      console.warn(`Dados inválidos em "${CHAVE_STORAGE}":`, erro);
      return { lista: [], aviso: 'Os dados salvos eram inválidos e foram ignorados.' };
    }
  }

  function normalizarLista(dados) {
    if (!Array.isArray(dados)) {
      return { lista: [], aviso: 'Os dados salvos eram inválidos e foram ignorados.' };
    }

    const idsVistos = new Set();
    const lista = [];
    let descartados = 0;

    for (const item of dados) {
      const computador = normalizarItem(item);
      if (!computador) {
        descartados += 1;
        continue;
      }
      if (idsVistos.has(computador.id)) computador.id = gerarId();
      idsVistos.add(computador.id);
      lista.push(computador);
    }

    const aviso = descartados > 0
      ? 'Alguns cadastros salvos tinham dados inválidos e foram ignorados.'
      : '';
    return { lista, aviso };
  }

  function normalizarItem(item) {
    if (!item || typeof item !== 'object') return null;

    const { nome, cpu, gpu, ram, armazenamento, preco } = item;
    const textoValido = (valor) => typeof valor === 'string' && valor.trim() !== '';
    const numeroValido = (valor) => typeof valor === 'number' && Number.isFinite(valor) && valor >= 0;

    if (!textoValido(nome) || !textoValido(cpu) || !textoValido(gpu)) return null;
    if (!numeroValido(ram) || !numeroValido(armazenamento) || !numeroValido(preco)) return null;

    return {
      id: typeof item.id === 'string' && item.id !== '' ? item.id : gerarId(),
      nome: nome.trim(),
      cpu: cpu.trim(),
      gpu: gpu.trim(),
      ram,
      armazenamento,
      preco,
    };
  }

  function salvar() {
    try {
      window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(computadores));
      return true;
    } catch (erro) {
      console.warn('Não foi possível salvar no localStorage:', erro);
      return false;
    }
  }

  // ------------------------------------------------------------------
  // Estado
  // ------------------------------------------------------------------

  function adicionar(dados) {
    computadores.push({ id: gerarId(), ...dados });
    const salvou = salvar();
    renderizarLista();
    return salvou;
  }

  function remover(id) {
    const indice = computadores.findIndex((computador) => computador.id === id);
    if (indice === -1) return;

    const [removido] = computadores.splice(indice, 1);
    selecionados = selecionados.filter((selecionado) => selecionado !== id);
    const salvou = salvar();
    renderizarLista();
    focarAposRemocao(indice);

    definirMensagem(
      salvou
        ? `Computador "${removido.nome}" removido.`
        : `Computador "${removido.nome}" removido, mas não foi possível salvar no navegador.`,
      salvou ? 'sucesso' : 'alerta',
    );
  }

  function alternarSelecao(id) {
    if (selecionados.includes(id)) {
      selecionados = selecionados.filter((selecionado) => selecionado !== id);
    } else if (selecionados.length < MAX_SELECIONADOS) {
      selecionados.push(id);
    }
    atualizarSelecao();
  }

  function buscarPorId(id) {
    return computadores.find((computador) => computador.id === id);
  }

  // ------------------------------------------------------------------
  // Formulário
  // ------------------------------------------------------------------

  function lerFormulario() {
    const textos = [
      { elemento: campos.nome, mensagem: 'Informe o nome do computador.' },
      { elemento: campos.cpu, mensagem: 'Informe a CPU.' },
      { elemento: campos.gpu, mensagem: 'Informe a GPU.' },
    ];

    for (const { elemento, mensagem: texto } of textos) {
      elemento.setCustomValidity(elemento.value.trim() === '' ? texto : '');
    }

    if (!form.reportValidity()) return null;

    const dados = {
      nome: campos.nome.value.trim(),
      cpu: campos.cpu.value.trim(),
      gpu: campos.gpu.value.trim(),
      ram: campos.ram.valueAsNumber,
      armazenamento: campos.armazenamento.valueAsNumber,
      preco: campos.preco.valueAsNumber,
    };

    const numeros = [dados.ram, dados.armazenamento, dados.preco];
    if (!numeros.every((valor) => Number.isFinite(valor) && valor >= 0)) return null;

    return dados;
  }

  function aoEnviarFormulario(evento) {
    evento.preventDefault();

    const dados = lerFormulario();
    if (!dados) return;

    const salvou = adicionar(dados);
    form.reset();
    campos.nome.focus();

    definirMensagem(
      salvou
        ? `Computador "${dados.nome}" cadastrado.`
        : `Computador "${dados.nome}" cadastrado, mas não foi possível salvar no navegador.`,
      salvou ? 'sucesso' : 'alerta',
    );
  }

  // ------------------------------------------------------------------
  // Renderização
  // ------------------------------------------------------------------

  function renderizarLista() {
    lista.textContent = '';
    listaVazia.hidden = computadores.length > 0;
    contador.textContent = computadores.length === 1
      ? '1 computador cadastrado'
      : `${computadores.length} computadores cadastrados`;

    for (const computador of computadores) {
      lista.appendChild(criarItemLista(computador));
    }

    atualizarSelecao();
  }

  function criarItemLista(computador) {
    const item = criarElemento('li', 'item');
    item.dataset.id = computador.id;

    const cabecalho = criarElemento('div', 'item-cabecalho');
    cabecalho.appendChild(criarElemento('h3', 'item-nome', computador.nome));
    cabecalho.appendChild(criarElemento('span', 'item-preco', formatadorMoeda.format(computador.preco)));

    const especificacoes = criarElemento('dl', 'item-especificacoes');
    adicionarPar(especificacoes, 'CPU', computador.cpu);
    adicionarPar(especificacoes, 'GPU', computador.gpu);
    adicionarPar(especificacoes, 'RAM', formatarGB(computador.ram));
    adicionarPar(especificacoes, 'Armazenamento', formatarGB(computador.armazenamento));

    const acoes = criarElemento('div', 'item-acoes');

    const opcao = criarElemento('label', 'opcao-selecao');
    const caixa = criarElemento('input');
    caixa.type = 'checkbox';
    caixa.addEventListener('change', () => alternarSelecao(computador.id));
    opcao.appendChild(caixa);
    opcao.appendChild(document.createTextNode('Comparar'));

    const botaoRemover = criarElemento('button', 'botao botao-secundario botao-remover', 'Remover');
    botaoRemover.type = 'button';
    botaoRemover.setAttribute('aria-label', `Remover ${computador.nome}`);
    botaoRemover.addEventListener('click', () => remover(computador.id));

    acoes.appendChild(opcao);
    acoes.appendChild(botaoRemover);

    item.appendChild(cabecalho);
    item.appendChild(especificacoes);
    item.appendChild(acoes);

    return item;
  }

  function atualizarSelecao() {
    const limiteAtingido = selecionados.length >= MAX_SELECIONADOS;

    for (const item of lista.children) {
      const marcado = selecionados.includes(item.dataset.id);
      const caixa = item.querySelector('input[type="checkbox"]');
      caixa.checked = marcado;
      caixa.disabled = !marcado && limiteAtingido;
      item.classList.toggle('selecionado', marcado);
    }

    renderizarComparacao();
  }

  function renderizarComparacao() {
    const pares = selecionados.map(buscarPorId);
    const pronto = pares.length === MAX_SELECIONADOS && pares.every(Boolean);

    comparacao.hidden = !pronto;
    comparacaoVazia.hidden = pronto;

    if (!pronto) {
      comparacaoVazia.textContent = selecionados.length === 0
        ? 'Selecione dois computadores na lista para comparar.'
        : 'Selecione mais um computador para comparar.';
      return;
    }

    const [primeiro, segundo] = pares;
    comparacaoNomeA.textContent = primeiro.nome;
    comparacaoNomeB.textContent = segundo.nome;
    comparacaoCorpo.textContent = '';

    for (const especificacao of ESPECIFICACOES) {
      const valorA = primeiro[especificacao.chave];
      const valorB = segundo[especificacao.chave];
      const destaque = especificacao.melhor
        ? avaliarDestaque(valorA, valorB, especificacao.melhor)
        : null;
      comparacaoCorpo.appendChild(criarLinhaComparacao(especificacao, valorA, valorB, destaque));
    }
  }

  function avaliarDestaque(valorA, valorB, criterio) {
    if (valorA === valorB) return { a: true, b: true, empate: true };
    const aMelhor = criterio === 'maior' ? valorA > valorB : valorA < valorB;
    return { a: aMelhor, b: !aMelhor, empate: false };
  }

  function criarLinhaComparacao(especificacao, valorA, valorB, destaque) {
    const linha = criarElemento('tr');

    const celulaRotulo = criarElemento('th', '', especificacao.rotulo);
    celulaRotulo.scope = 'row';
    linha.appendChild(celulaRotulo);

    const celulaA = criarCelulaValor(especificacao.formatar(valorA), destaque && destaque.a, destaque);
    const celulaB = criarCelulaValor(especificacao.formatar(valorB), destaque && destaque.b, destaque);
    linha.appendChild(celulaA);
    linha.appendChild(celulaB);

    return linha;
  }

  function criarCelulaValor(texto, destacado, destaque) {
    const celula = criarElemento('td', destacado ? 'destaque' : '', texto);
    if (destacado) {
      celula.appendChild(criarElemento('span', 'selo', destaque.empate ? 'Empate' : 'Melhor'));
    }
    return celula;
  }

  // ------------------------------------------------------------------
  // Utilitários
  // ------------------------------------------------------------------

  function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function adicionarPar(listaDeDefinicoes, termo, descricao) {
    listaDeDefinicoes.appendChild(criarElemento('dt', '', termo));
    listaDeDefinicoes.appendChild(criarElemento('dd', '', descricao));
  }

  function formatarGB(valor) {
    return `${formatadorNumero.format(valor)} GB`;
  }

  function gerarId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `pc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function definirMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = tipo ? `mensagem mensagem-${tipo}` : 'mensagem';
  }

  function focarAposRemocao(indice) {
    const botoes = lista.querySelectorAll('.botao-remover');
    if (botoes.length === 0) {
      campos.nome.focus();
      return;
    }
    botoes[Math.min(indice, botoes.length - 1)].focus();
  }

  // ------------------------------------------------------------------
  // Inicialização
  // ------------------------------------------------------------------

  for (const elemento of [campos.nome, campos.cpu, campos.gpu]) {
    elemento.addEventListener('input', () => elemento.setCustomValidity(''));
  }
  form.addEventListener('submit', aoEnviarFormulario);

  const { lista: salvos, aviso } = carregar();
  computadores = salvos;
  renderizarLista();
  if (aviso) definirMensagem(aviso, 'alerta');
})();
