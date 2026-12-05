# Relatório — Experimento: Comparador de Cafés (Pipeline Headless)

## Objetivo
Testar o `run-solution-cooker.sh` (etapa 6) de ponta a ponta com uma spec de
comparador de cafés (frontend + backend, API REST, dados fake).

## Spec
Comparador de cafés: backend Node.js (http nativo) servindo API REST com dados
fake (nome, estilo, nota 0-10, preço, descrição) via seed; frontend vanilla
consumindo a API e comparando dois cafés lado a lado.

## Resultado
- Pipeline concluído com sucesso.
- 9 tasks geradas, cada uma com implementer → reviewer → tester.
- Auditor executado ao final.
- 31 fases, 563 steps.

## Métricas
- **Total tokens in**: 1.192.349
- **Total tokens out**: 277.758
- **Total reasoning**: 74.638
- **Steps**: 563

Detalhes por fase em `metrics.json`.

## Artefatos
- `logs/`: output JSON de cada fase.
- `code/`: código gerado (docs/tasks/, tests/, e outros arquivos copiados).
- `metrics.json`: tokens por fase.

## Observação
O script foi melhorado durante o experimento para copiar todo o workdir
(exceto .git, node_modules, .opencode) para `code/`, em vez de apenas
app/tests/docs. O código gerado (server/, public/, package.json) foi salvo.
