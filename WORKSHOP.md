# Mapa do workshop

## Estrutura de branches

Cadeia linear: cada base herda da resposta anterior, para que o participante
comece sempre de um estado estável.

```
main
 └─ etapa-1            ──► etapa-1-resposta
      └─ etapa-2       ──► etapa-2-resposta
           └─ etapa-3  ──► etapa-3-resposta
                └─ etapa-4 ──► etapa-4-resposta
                     └─ etapa-5 ──► etapa-5-resposta
```

- `main`: documentação, licença e ignore.
- `etapa-N`: ponto de partida da etapa.
- `etapa-N-resposta`: estado final esperado (artefatos gerados pelo agente).

## Navegação

```bash
# Iniciar uma etapa
git checkout etapa-N

# Comparar seu trabalho com a resposta esperada
git diff etapa-N..etapa-N-resposta

# Ver apenas os arquivos alterados
git diff --stat etapa-N..etapa-N-resposta
```

## Checkpoints imutáveis

Cada branch tem uma tag `checkpoint/<branch>` apontando para o commit de
referência, para comparação estável mesmo que os branches sejam movidos:

```bash
git diff checkpoint/etapa-1..checkpoint/etapa-1-resposta
```

## Regras de estabilidade

- Não fazer push direto em `main` nem em branches `*-resposta`.
- Mudanças de conteúdo (agentes, skills, comandos) entram via Fase 2,
  commitadas de forma incremental para manter o "lastro" comparável.
- Branches `*-resposta` são a referência do instrutor; não reescrevê-los.

## Pipeline headless

Execute todo o pipeline de agentes de forma automatizada com
`./scripts/run-solution-cooker.sh <spec.md> <outdir> [--interactive]`.

O script roda interview → task-create → (implementer → reviewer → tester por task)
→ auditor, salvando logs, métricas e código em `<outdir>/`.

Por padrão auto-responde (sim/OK/confirmo); com `--interactive` pausa para input.

## Fases

- **Fase 1 (atual):** estrutura de branches, tags e documentação.
- **Fase 2:** popular cada `etapa-N-resposta` com os artefatos (agentes,
  skills, comandos) correspondentes ao tema da etapa.
