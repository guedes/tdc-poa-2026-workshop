# 03 — Formulário de cadastro com validação

## Descrição

Montar o formulário na seção 1 de `app/index.html`, com um `<label>` vinculado a cada campo:

| Campo | Tipo | Regras |
|---|---|---|
| Nome | texto | obrigatório, não vazio após `trim` |
| CPU | texto | obrigatório, não vazio após `trim` |
| GPU | texto | obrigatório, não vazio após `trim` |
| RAM (GB) | `number` | obrigatório, inteiro ≥ 1 (`min="1"`, `step="1"`) |
| Armazenamento (GB) | `number` | obrigatório, inteiro ≥ 1 (`min="1"`, `step="1"`) |
| Preço (R$) | `number` | obrigatório, > 0, até 2 casas decimais (`min="0.01"`, `step="0.01"`) |

- Validação nativa do HTML5 (`required`, `min`, `step`): o navegador exibe as mensagens no idioma dele; o cadastro só é processado quando o formulário é válido.
- Ao cadastrar: aplicar `trim` nos textos, converter os números, chamar `adicionarComputador` e `salvarEstado`, re-renderizar a lista (tarefa 04) e resetar o formulário.
- Mensagens em uma região `aria-live` na seção do formulário:
  - "Computador cadastrado." após salvar, permanecendo até a próxima ação.
  - Se `salvarEstado` falhar, o computador permanece na lista em memória e a mensagem avisa que os dados não serão persistidos ao recarregar.

## Depende de

02 (e 04 para a atualização da lista — até lá, o resultado é verificado diretamente em `pc-comparator`).

## Critérios de aceite

- Enviar com campos vazios ou inválidos (RAM = 0, preço = 0, preço com três casas decimais) mostra as mensagens do navegador e não cadastra nada.
- Cadastrar um computador válido grava o registro em `pc-comparator`, limpa o formulário e mostra "Computador cadastrado."
- Com a gravação bloqueada, o cadastro não quebra a página e a mensagem de falha aparece.
