# 01 — Estrutura da página e estilo base

## Descrição

Criar o esqueleto da aplicação em `app/`, abrindo diretamente no navegador (`file://`), sem dependências, bundler ou servidor.

- `app/index.html`
  - `<html lang="pt-BR">`, `<title>PC Comparator</title>`.
  - Cabeçalho com o título "PC Comparator" e o subtítulo "Compare especificações e preço de dois computadores".
  - Três seções, nesta ordem: (1) formulário "Cadastrar computador", (2) "Computadores cadastrados", (3) "Comparação".
  - Carregar `style.css` por `<link>` no `<head>` e `app.js` por `<script src="app.js" defer>` — script clássico, pois `<script type="module">` é bloqueado por CORS em `file://`.
- `app/style.css`
  - Tema claro, fontes do sistema (sem webfonts), coluna única com largura máxima de ~960px centralizada.
  - Paleta neutra: cinzas para texto e bordas, linhas alternadas bem claras nas tabelas; o verde fica reservado ao destaque "Melhor".
  - Estilo base das tabelas (bordas leves, células com espaçamento, `<caption>` visível) e contêiner com rolagem horizontal em tela estreita.
- `app/app.js`: arquivo vazio (ou apenas o ponto de entrada), para que a página abra sem erros.

As seções ficam vazias nesta tarefa; o conteúdo de cada uma é montado nas tarefas 03, 04 e 06.

## Depende de

Nenhuma.

## Critérios de aceite

- Abrir `app/index.html` no navegador (Chrome, Firefox ou Edge) mostra o cabeçalho e as três seções, sem erros no console.
- `style.css` e `app.js` são carregados a partir de `app/`, sem servidor, build ou `fetch`.
- Em uma janela estreita, a página não quebra o layout.
