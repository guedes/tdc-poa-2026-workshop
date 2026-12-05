# 04 — Lista de computadores e remoção

## Descrição

Renderizar a seção 2 como uma tabela com `<caption>`, na ordem de cadastro (mais antigo primeiro), com as colunas: Nome | CPU | GPU | RAM | Armazenamento | Preço | ações.

- Linhas montadas com `createElement` / `textContent` — nunca `innerHTML` com texto digitado pelo usuário.
- RAM e armazenamento exibidos como "16 GB" e "512 GB" (`formatarGB`); preço como "R$ 3.500,00" (`formatarBRL`).
- Botão "Remover" em cada linha: pede confirmação via `confirm()` nativo. Confirmado, chama `removerComputador` e `salvarEstado`; cancelado, nada acontece.
- Lista vazia: mensagem "Nenhum computador cadastrado."
- A renderização da lista é chamada após cada alteração de estado (cadastro, remoção e, a partir da tarefa 05, seleção), e apenas lê o estado.
- Textos longos quebram linha dentro da célula; em tela estreita a tabela rola horizontalmente dentro da própria seção.

## Depende de

02 (e 03 para o fluxo completo pelo formulário).

## Critérios de aceite

- Cadastrar pelo formulário faz a linha aparecer ao final da lista, com os valores formatados.
- "Remover" com confirmação apaga a linha e o registro de `pc-comparator`; cancelar mantém tudo.
- Sem computadores cadastrados, a mensagem de lista vazia é exibida.
- Um nome com caracteres como `<b>` ou `<script>` aparece como texto, sem ser interpretado como HTML.
