# 07 — Verificação manual ponta a ponta

## Descrição

Percorrer o roteiro abaixo em cada navegador disponível (Chrome, Firefox, Edge), abrindo `app/index.html` diretamente (`file://`), e registrar o resultado nesta tarefa. Não há testes automatizados: a aplicação não tem dependências e roda apenas no navegador.

## Roteiro

1. Abrir `app/index.html`: cabeçalho e três seções visíveis, console sem erros.
2. Cadastro inválido: enviar com campos vazios, RAM = 0, armazenamento = 0,5 e preço = 0 → mensagens do navegador, nada cadastrado.
3. Cadastro válido: cadastrar três computadores com especificações variadas, incluindo um com nome repetido → linhas na ordem de cadastro, valores formatados ("16 GB", "R$ 3.500,00") e mensagem de sucesso.
4. Persistência: recarregar a página → os três continuam na lista.
5. Remoção: clicar em "Remover" e cancelar → nada muda; confirmar → a linha some e o registro sai de `pc-comparator`.
6. Seleção: marcar dois → o terceiro checkbox fica desabilitado e a dica aparece; desmarcar um → os checkboxes voltam a ser habilitados; recarregar → seleção vazia, lista intacta.
7. Comparação: com dois marcados, a tabela aparece com as especificações nas linhas e os computadores na ordem da lista; destaque na maior RAM, no maior armazenamento e no menor preço, com o rótulo "Melhor". Cadastrar dois computadores com a mesma RAM e conferir que as duas células ficam destacadas. Conferir que Nome, CPU e GPU não têm destaque.
8. Falha de gravação: no console, fazer `Storage.prototype.setItem` lançar uma exceção e cadastrar um computador → ele aparece na lista, a mensagem de falha é exibida e a página não quebra.
9. Dados corrompidos: gravar `"abc"` em `pc-comparator` e recarregar → lista vazia, sem erro.
10. Texto longo e janela estreita: cadastrar um computador com CPU e GPU muito longos e reduzir a largura da janela → os textos quebram linha e as tabelas rolam horizontalmente sem quebrar o layout.
11. Injeção de HTML: cadastrar um computador com o nome `<b>teste</b>` → o texto aparece literalmente.
12. Console sem erros ou avisos durante todo o roteiro.

## Depende de

01 a 06.

## Critérios de aceite

- Todos os itens do roteiro executados e aprovados em pelo menos um navegador (idealmente nos três).
- Eventuais falhas viram tarefas de correção antes de considerar o MVP concluído.

## Registro da verificação (2026-12-04)

- **Automatizado no Chrome (headless)**, com uma página de teste carregando o `app/` real e disparando os eventos do roteiro por script: 61 verificações, todas aprovadas, cobrindo os itens 1 a 12. Nos itens 5 e 6 o `confirm()` foi substituído por uma função controlada (cancelar e confirmar).
- **Persistência (itens 4 e 6)**: uma segunda abertura no mesmo perfil do navegador carregou os computadores salvos, com a seleção vazia.
- **Layout (item 10)**: capturas de tela a 1280px no Chrome e no Firefox, e em viewport de 390px no Chrome. A 500px, a largura da página ficou igual à do viewport (sem rolagem da página) e as duas tabelas rolaram dentro das próprias seções.
- **Defeito encontrado e corrigido durante a verificação**: Nome, CPU e GPU recebiam destaque quando os dois computadores tinham o mesmo valor; agora só RAM, Armazenamento e Preço são comparados.
- **Ainda por conferir em uma janela real**: a aparência das mensagens nativas de validação (item 2) e do diálogo de confirmação (item 5), uma recarga real da página e a passada no Edge.
