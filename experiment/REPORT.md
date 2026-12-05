# Relatório — Comparação Etapa 1 vs Etapa 2 (PC Comparator)

## Métricas de tokens

| Fase | Etapa 1 (in/out/reasoning) | Etapa 2 (in/out/reasoning) |
|---|---|---|
| Entrevista/Plan | 15.893 / 1.862 / 5.970 | 32.284 / 5.330 / 18.625 |
| Tarefas | — | 47.558 / 5.156 / 9.833 |
| Build | 68.400 / 19.387 / 31.911 | 224.672 / 27.948 / 42.693 |
| **Total** | **84.293 / 21.249 / 37.881** | **304.514 / 38.434 / 71.151** |

- Etapa 2 consumiu **~3,6x mais tokens de entrada** e **~1,8x mais de saída** que a Etapa 1.
- Etapa 2 teve mais passos (39 vs 31), refletindo o fluxo multi-agente (interview → task-create → build).

## Tamanho do código gerado

| Arquivo | Etapa 1 | Etapa 2 |
|---|---|---|
| index.html | 88 linhas | 63 linhas |
| style.css | 266 linhas | 234 linhas |
| app.js | 399 linhas | 469 linhas |
| **Total** | **753** | **766** |

Tamanhos similares; a Etapa 2 concentrou mais lógica em `app.js` (validação, destaque, casos de borda).

## Diferenças de qualidade

### Etapa 1 (Plan → Build, prompt direto)
- Seguiu o `PROMPT-01.md` de forma direta.
- HTML com `aria-labelledby`, `role="alert"`, `novalidate`, `inputmode`, `visually-hidden` (acessibilidade mais rica).
- Validação nativa do HTML5 (sem código extra).
- Destaque por classe `.best` (só cor) — sem rótulo "Melhor".
- Sem testes automatizados mencionados.
- Código mais "genérico", sem casos de borda explícitos.

### Etapa 2 (interview → task-create → Build)
- Spec refinada pela entrevista (14 decisões: idioma pt-BR, tema claro, destaque com rótulo "Melhor", empate destaca ambos, validação nativa, persistência, etc.).
- HTML em português (classes e ids em pt-BR), cabeçalho com subtítulo.
- Validação nativa + região de mensagem (`aria-live`).
- Destaque com fundo verde + negrito + rótulo "Melhor" (não depende só de cor).
- **Executou 61 verificações automatizadas** e corrigiu 3 defeitos (destaque indevido em Nome/CPU/GPU, colunas espremidas, espaço vazio).
- Tratou casos de borda: dados corrompidos, nome com HTML, falha de gravação, viewport estreito.
- Gerou `docs/tasks/` com 7 tarefas detalhadas (lastro de rastreabilidade).

## ROI

- **Tokens**: Etapa 2 custou ~3,6x mais tokens de entrada para um ganho de qualidade incremental (mais casos de borda, testes, rastreabilidade).
- **Qualidade**: Etapa 2 entregou spec mais precisa (via entrevista), código mais robusto (testes + correções) e documentação de tarefas.
- **Tempo**: Etapa 2 exigiu mais rodadas (entrevista multi-rodada + tasks), mas reduziu retrabalho (defeitos corrigidos antes da entrega).

### Recomendação
- **Etapa 1** é suficiente para protótipos rápidos ou quando a spec já está clara.
- **Etapa 2** vale o custo quando há ambiguidade nos requisitos, necessidade de rastreabilidade (tasks) ou qualidade/robustez maior (testes, casos de borda).
- O ROI de tokens é baixo para projetos pequenos, mas cresce com a complexidade e a necessidade de auditoria.

## Conclusão
A Etapa 2 produziu código mais robusto e bem documentado, ao custo de ~3,6x mais tokens. Para o workshop, a comparação demonstra o valor do fluxo multi-agente (interview → task-create → build) em cenários onde a spec não está 100% definida.
