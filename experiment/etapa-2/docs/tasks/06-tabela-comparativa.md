# 06 — Tabela comparativa com destaque do melhor valor

## Descrição

Renderizar a seção 3 como uma tabela com `<caption>`, atualizada automaticamente a cada mudança de seleção — sem botão "Comparar".

- Com exatamente 2 computadores selecionados: linhas = Nome, CPU, GPU, RAM, Armazenamento, Preço; colunas = os dois computadores lado a lado, na ordem da lista (não na ordem em que foram marcados), com o cabeçalho mostrando apenas o nome de cada um.
- Com 0 ou 1 selecionado: texto "Selecione 2 computadores para comparar (N de 2)".
- Destaque: na linha de RAM e na de Armazenamento, a célula com o maior valor; na linha de Preço, a célula com o menor valor. A célula vencedora recebe a classe de destaque (fundo verde + negrito, definida em `style.css`) e o rótulo "Melhor" ao lado do valor. Em empate, as duas células são destacadas. Nome, CPU e GPU nunca recebem destaque.
- Montagem com `createElement` / `textContent`; valores formatados com `formatarGB` e `formatarBRL`.

## Depende de

05.

## Critérios de aceite

- Marcar dois computadores exibe a tabela; desmarcar um deles volta ao placeholder com a contagem.
- O destaque cai na maior RAM, no maior armazenamento e no menor preço; com valores iguais, as duas células ficam destacadas.
- CPU, GPU e Nome não recebem destaque.
- A ordem das colunas segue a lista, mesmo quando a ordem de marcação é a inversa.
