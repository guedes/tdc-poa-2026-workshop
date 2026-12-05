---
name: tester
description: Executa testes e mede cobertura com ferramentas determinísticas (node --test, c8). Use para validar código.
---

# Skill: tester

Valida código usando ferramentas determinísticas, não "pensando" sobre testes.

## Quando usar
- Após implementar uma mudança.
- Para medir cobertura.

## Ferramentas
- `node --test tests/` — roda testes (determinístico).
- `c8 node --test tests/` — cobertura com c8.
- `node --test --experimental-test-coverage tests/` — cobertura nativa.

## Processo
1. Extraia lógica pura (sem DOM) para facilitar testes.
2. Escreva testes em `tests/` (node --test).
3. Rode `npm test` e `npm run coverage`.
4. Reporte falhas e cobertura.
