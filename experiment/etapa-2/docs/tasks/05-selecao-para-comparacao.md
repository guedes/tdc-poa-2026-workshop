# 05 — Seleção de dois computadores para comparação

## Descrição

Acrescentar a coluna de seleção ("Comparar") como primeira coluna da lista da seção 2.

- Um checkbox por linha, vinculado ao `id` do computador; marcar ou desmarcar chama `alternarSelecao(id)`.
- Limite de 2: com dois computadores marcados, os demais checkboxes ficam desabilitados e aparece a dica "Máximo de 2 computadores selecionados".
- A seleção vive apenas em memória: recarregar a página limpa a seleção.
- Remover um computador selecionado libera a vaga (a remoção já o tira da seleção na tarefa 02).
- Toda mudança de seleção re-renderiza a lista (e, a partir da tarefa 06, a comparação).

## Depende de

04.

## Critérios de aceite

- Só é possível marcar dois computadores; o terceiro checkbox está desabilitado e a dica aparece.
- Desmarcar um dos dois reabilita os demais checkboxes.
- Recarregar a página mantém os computadores cadastrados e limpa a seleção.
- Remover um computador selecionado deixa apenas um selecionado e reabilita os checkboxes.
