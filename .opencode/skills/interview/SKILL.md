---
name: interview
description: Entrevista o usuário até alcançar um entendimento compartilhado, mapeando uma árvore de design (design tree). Use quando precisar entender o que será construído antes de implementar.
---

# Skill: interview

Entrevista o usuário até alcançar um entendimento compartilhado, mapeando uma
árvore de design (design tree): toda decisão ramifica nas decisões que dela
dependem.

## Processo
1. Trabalhe a árvore em **rodadas**. A **fronteira** são as decisões cujos
   pré-requisitos já estão resolvidos.
2. Pergunte toda a fronteira em uma rodada: numere cada pergunta e dê sua
   resposta recomendada. Formate cada pergunta para que "sim" aceite a
   recomendação.
3. Aguarde as respostas do usuário antes da próxima rodada; recompute a
   fronteira.
4. Fatos são sua responsabilidade: despache sub-agentes para descobrir fatos do
   ambiente; nunca peça ao usuário o que você pode procurar.
5. A sessão termina quando a fronteira estiver vazia. Não aja até o usuário
   confirmar o entendimento compartilhado.
