# 02 — Camada de estado e persistência

## Descrição

Implementar em `app.js` as funções de estado e regras, sem tocar no DOM. Um computador é representado por `{ id, name, cpu, gpu, ramGb, storageGb, price }`, com `ramGb` e `storageGb` inteiros e `price` como número em reais. Nomes podem se repetir: a identidade é o `id`.

- `carregarEstado()`: lê a chave `pc-comparator` do localStorage e devolve o array de computadores. Valor ausente, que não seja JSON ou que não seja um array → lista vazia. Itens malformados são ignorados.
- `salvarEstado()`: grava o array JSON puro (sem envelope de versão) na chave `pc-comparator`. Se a gravação falhar (modo privado, cota), devolve falha sem lançar exceção.
- `adicionarComputador(dados)`: cria o registro com `id` gerado por `crypto.randomUUID()` (fallback: `Date.now()` + número aleatório) e o adiciona ao estado.
- `removerComputador(id)`: remove o computador; se ele estiver selecionado, também o tira da seleção.
- Seleção em memória (não persistida): `alternarSelecao(id)` marca ou desmarca um computador, com no máximo 2 selecionados — com dois marcados, um terceiro `id` não é marcado.
- `melhorValor(campo, a, b)`: para `ramGb` e `storageGb` vence o maior valor; para `price` vence o menor; valores iguais devolvem empate. Para os demais campos (Nome, CPU, GPU) devolve `null`, e a tabela comparativa nunca os destaca.
- Formatação em funções puras: `formatarGB(n)` → "16 GB"; `formatarBRL(n)` → "R$ 3.500,00", via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.

Os nomes acima são sugestões; o que importa é manter este grupo separado da renderização (tarefa 03 em diante).

## Depende de

01.

## Critérios de aceite

- No console do navegador, adicionar um computador e recarregar a página mantém os dados em `pc-comparator`.
- Gravar um valor inválido em `pc-comparator` (ex.: `"abc"` ou `{"a": 1}`) e recarregar não gera erro: a lista começa vazia.
- Com a gravação bloqueada (simular `Storage.prototype.setItem` lançando exceção), `salvarEstado` devolve falha sem quebrar a página.
- `melhorValor` devolve empate para valores iguais e respeita a direção de cada campo (maior para RAM e armazenamento, menor para preço).
