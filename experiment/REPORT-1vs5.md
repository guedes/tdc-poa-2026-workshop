# Relatório — Comparação Etapa 1 vs Etapa 5 (PC Comparator)

## Métricas de tokens

| Fase | Etapa 1 (in/out/reasoning) | Etapa 5 (in/out/reasoning) |
|---|---|---|
| Entrevista/Plan | 15.893 / 1.862 / 5.970 | 93.021 / 9.612 / 10.612 |
| Tarefas | — | — |
| Implementer/Build | 68.400 / 19.387 / 31.911 | (incluído na entrevista) |
| Reviewer | — | 87.192 / 55.629 / 0 |
| Tester | — | 17.685 / 1.037 / 295 |
| Auditor | — | 21.941 / 5.879 / 0 |
| **Total** | **84.293 / 21.249 / 37.881** | **219.839 / 72.157 / 10.907** |

- Etapa 5 consumiu **~2,6x mais tokens de entrada** e **~3,4x mais de saída** que a Etapa 1.
- O maior custo da Etapa 5 foi o reviewer (87.192 in / 55.629 out) e a entrevista (93.021 in).

## Tamanho do código gerado

| Arquivo | Etapa 1 | Etapa 5 |
|---|---|---|
| index.html | 88 linhas | 73 linhas |
| style.css | 266 linhas | 182 linhas |
| app.js | 399 linhas | 386 linhas |
| tests/ | — | 77 linhas (10 testes) |
| **Total** | **753** | **718** |

## Diferenças de qualidade

### Etapa 1 (Plan → Build, prompt direto)
- Spec direta do PROMPT-01.
- HTML com acessibilidade rica (aria, novalidate).
- Validação nativa.
- Sem testes, sem revisão formal, sem auditoria.
- Código mais genérico.

### Etapa 5 (fluxo completo: interview → implementer → reviewer → tester → auditor)
- Spec refinada pela entrevista (muitas decisões explícitas).
- Implementação + revisão formal (reviewer) + testes (tester) + auditoria de segurança (auditor).
- Casos de borda, testes automatizados (node --test), cobertura.
- Auditoria de segurança (XSS, persistência, validação).
- Maior rastreabilidade e robustez.

## ROI

- **Tokens**: Etapa 5 custou ~2,6x mais tokens, mas entregou revisão formal, testes e auditoria de segurança.
- **Qualidade**: Etapa 5 é significativamente mais robusta (testes, casos de borda, auditoria).
- **Trade-off**: Etapa 5 vale para projetos que exigem segurança e rastreabilidade; Etapa 1 para protótipos rápidos.

### Recomendação
- **Etapa 1** para protótipos rápidos com spec clara.
- **Etapa 5** (fluxo completo) para projetos de produção que exigem segurança, testes e rastreabilidade.

## Conclusão
Etapa 5 consumiu ~2,6x mais tokens que a Etapa 1, mas entregou um fluxo completo (entrevista, implementação, revisão, testes, auditoria) com maior robustez e segurança. O custo adicional se justifica quando a segurança e a rastreabilidade são requisitos.
