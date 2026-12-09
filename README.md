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

## Pipeline headless

Executa todo o pipeline de agentes de uma vez, sem interação (ou com pausas, se pedido):

```bash
./scripts/run-solution-cooker.sh <spec.md> <outdir> [--interactive]
```

Exemplo:

```bash
./scripts/run-solution-cooker.sh PROMPT-01.md ./experiment/run-01
```

O `<outdir>` é relativo ao diretório de onde você chamou o script (`experiment/` já está no
`.gitignore`), então nada do run polui o working tree do repositório.

### Fases

| Fase | Agente | O que faz |
| --- | --- | --- |
| 1 | `interview` | entrevista sobre a spec até convergir |
| 2 | `task-create` | gera as tasks em `docs/tasks/` e espera o OK |
| 3 | `implementer` → `reviewer` → `tester` | uma sessão isolada por fase, para **cada** task |
| 4 | `auditor` | auditoria de segurança do código final |

### Como funciona por dentro

- **Isolamento:** o pipeline clona o repositório num diretório temporário em `$TMPDIR`
  (`/tmp` por padrão), roda tudo lá dentro e apaga o clone ao sair. Nada é commitado.
- **Caminhos:** `<spec.md>` e `<outdir>` são convertidos para caminho absoluto **antes** de
  entrar no clone. Isso é o que garante que logs, métricas e código caiam no `outdir` que
  você pediu, e não dentro do clone descartável.
- **Clone sem hardlinks:** `git clone --no-hardlinks`, para que um `git gc`/`repack` de um
  agente no clone não afete o object database do repositório original.

### De onde vêm os agentes

Em um projeto real, `.opencode/` (agentes, skills, comandos) vive **no mesmo branch do
código** — não há nada a fazer. No workshop os agentes estão nos branches de checkpoint
(`etapa-2` … `etapa-6`) e o `main` não os tem, então o pipeline **puxa os agentes de um
branch que os contenha** e anuncia isso na primeira linha da saída:

```
==> agentes carregados de: etapa-6
```

Ordem de resolução:

1. `COOKER_BRANCH=<branch>`, se definida (falha com mensagem clara se o branch não existir);
2. o branch atual, se ele tiver os 6 agentes em `.opencode/agents/`;
3. `etapa-6`, depois `etapa-5`.

Se nenhum candidato tiver todos os agentes, o script aborta antes de qualquer chamada ao
modelo — evitando o antigo `Agent not found: "interview"` silencioso.

### Saídas em `<outdir>`

```
logs/*.json    output bruto (NDJSON) de cada execução do opencode
logs/*.err     stderr de cada execução — primeiro lugar a olhar quando algo falha
metrics.json   tokens (in/out/reasoning), steps e duração por fase
code/          árvore do clone após o run (app/, tests/, docs/ gerados, sem commit)
```

### Modos

- **Padrão (auto):** responde sozinho as perguntas — `sim para todos` no interview, `OK` no
  task-create — e envia `confirmo` ao final. Bom para demo e para runs longos.
- **`--interactive`:** pausa e pergunta a cada rodada (`Enter` aceita o default).

### Requisitos e variáveis

Requer `opencode`, `git`, `python3` e, opcionalmente, `rsync` (sem ele o script cai para
`find`/`cp`).

| Variável | Default | Para quê |
| --- | --- | --- |
| `COOKER_BRANCH` | branch atual (fallback `etapa-6`, `etapa-5`) | branch de onde vêm os agentes |
| `OPENCODE_BIN` | `opencode` | binário do opencode (útil para smoke test com um fake) |
| `TMPDIR` | `/tmp` | onde criar o clone temporário |

### Troubleshooting

- **`Arquivo ou diretório inexistente` ao escrever `logs/*.json`:** era o bug de caminho
  relativo resolvido dentro do clone temporário; já corrigido. Se reaparecer, verifique se
  você está rodando uma versão antiga do script.
- **`Agent not found: "<nome>"`:** o branch escolhido não tem `.opencode/agents/`. Use
  `COOKER_BRANCH` ou confira a linha `==> agentes carregados de: ...`.
- **Logs vazios:** veja o `logs/*.err` correspondente e a mensagem `!! agente '<nome>'
  terminou com erro` na saída do script.

Consulte `WORKSHOP.md` para detalhes do workshop.
