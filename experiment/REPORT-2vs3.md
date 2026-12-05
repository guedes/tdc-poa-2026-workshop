# Relatório — Comparação Etapa 2 vs Etapa 3 (PC Comparator)

## Métricas de tokens

| Fase | Etapa 2 (in/out/reasoning) | Etapa 3 (in/out/reasoning) |
|---|---|---|
| Entrevista / Implementer | 32.284 / 5.330 / 18.625 | 40.350 / 25.887 / 26.347 |
| Tarefas / Reviewer | 47.558 / 5.156 / 9.833 | 24.329 / 14.402 / 20.875 |
| Build | 224.672 / 27.948 / 42.693 | — |
| **Total** | **304.514 / 38.434 / 71.151** | **64.679 / 40.289 / 47.222** |

- Etapa 3 consumiu **~4,7x menos tokens de entrada** que a Etapa 2.
- Etapa 3 não teve fase de Build separada: o implementer já escreveu o código; o reviewer apenas revisou (read-only).
- Etapa 3 também testou o comando `/my-custom-reviewer` (9.756 in / 521 out / 457 reasoning) — funcional.

## Tamanho do código gerado

| Arquivo | Etapa 2 | Etapa 3 |
|---|---|---|
| index.html | 63 linhas | 94 linhas |
| style.css | 234 linhas | 411 linhas |
| app.js | 469 linhas | 404 linhas |
| **Total** | **766** | **909** |

Etapa 3 gerou mais código (mais CSS, mais HTML), mas menos JS.

## Diferenças de qualidade

### Etapa 2 (interview → task-create → Build)
- Spec refinada pela entrevista (14 decisões explícitas).
- HTML em pt-BR, classes/ids em pt-BR.
- 7 tarefas detalhadas em `docs/tasks/` (rastreabilidade).
- 61 verificações automatizadas + 3 defeitos corrigidos.
- Casos de borda: dados corrompidos, nome com HTML, falha de gravação, viewport estreito.
- Destaque com rótulo "Melhor".

### Etapa 3 (implementer + reviewer)
- Implementer seguiu o `PROMPT-01.md` direto (sem entrevista prévia).
- HTML em pt-BR, classes em pt-BR (consistente com etapa 2).
- Reviewer produziu relatório de achados (read-only, não editou).
- Sem tarefas geradas, sem testes automatizados mencionados.
- Código mais enxuto em JS, mais verboso em CSS.

## ROI

- **Tokens**: Etapa 3 foi muito mais barata (~4,7x menos entrada) e ainda produziu código + revisão.
- **Qualidade**: Etapa 2 entregou mais robustez (testes, casos de borda, rastreabilidade). Etapa 3 entregou revisão formal mas sem correções aplicadas (reviewer é read-only).
- **Trade-off**: Etapa 3 é eficiente para implementação rápida com revisão; Etapa 2 vale quando a spec é ambígua ou se precisa de rastreabilidade.

### Recomendação
- **Etapa 3** (implementer + reviewer) é ideal para fluxos rápidos com revisão humana/agentica.
- **Etapa 2** (interview → task-create → build) vale quando a spec está incompleta ou se precisa de tasks rastreáveis.
- O comando `/my-custom-reviewer` funcionou e permite revisão on-demand.

## Conclusão
Etapa 3 foi ~4,7x mais econômica em tokens e ainda entregou revisão formal, mas com menos robustez (sem testes/casos de borda explícitos) e sem rastreabilidade de tarefas. A escolha depende do trade-off entre custo e necessidade de auditoria.
