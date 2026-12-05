# Workshop TDC — Construindo agentes com OpenCode

Repositório de apoio ao workshop **"Como construir agentes usando OpenCode"**.

O workshop é dividido em 5 etapas. Cada etapa tem dois branches:

- `etapa-N` — ponto de partida (estado estável da etapa anterior + instruções).
- `etapa-N-resposta` — estado final esperado (artefatos gerados pelo agente).

Veja `WORKSHOP.md` para o mapa completo, instruções de navegação e comandos de comparação.

## Etapas

1. Plan & Build nativos do OpenCode (memória do Plan, Build não faz TDD a menos que pedido).
2. Agente/skill de entrevista + agente/skill de criação de demandas.
3. Skill de implementador (Build) + skill de revisor.
4. Testes: skill/agente de teste, comandos e ferramentas determinísticas de cobertura.
5. Skill + comando + agente auditor (revisão geral de segurança).

## Como usar

```bash
git checkout etapa-1          # começa a etapa 1
git diff etapa-1..etapa-1-resposta   # compara com a resposta esperada
```

Consulte `WORKSHOP.md` para detalhes.
