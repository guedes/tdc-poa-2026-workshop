#!/usr/bin/env bash
#
# run-solution-cooker.sh — Executa o pipeline de agentes de forma headless.
#
# Uso:
#   ./scripts/run-solution-cooker.sh <spec.md> <outdir> [--interactive]
#
# O pipeline:
#   1. interview   (converge via auto-resposta ou interativo)
#   2. task-create (gera tasks em docs/tasks/)
#   3. por task (sessão isolada): implementer -> reviewer -> tester
#   4. auditor     (auditoria de segurança do código final)
#
# Isolamento:
#   O pipeline roda num clone temporário em $TMPDIR (removido no EXIT) e não
#   commita nada. <spec.md> e <outdir> são resolvidos a partir do diretório
#   de onde o script foi chamado.
#
# Agentes:
#   Em um projeto real, .opencode/ está no mesmo branch do código, então nada
#   é feito. No workshop os agentes ficam nos branches de checkpoint
#   (etapa-6/etapa-5) e o main não os tem: o script reporta de qual branch
#   puxou os agentes. Force outro com COOKER_BRANCH=<branch>.
#
# Variáveis de ambiente:
#   COOKER_BRANCH   branch de onde vêm .opencode/agents (default: branch atual)
#   OPENCODE_BIN    binário do opencode (default: opencode)
#   TMPDIR          base do diretório temporário (default: /tmp)
#
# Saída:
#   <outdir>/logs/*.json   (output bruto por fase)
#   <outdir>/logs/*.err    (stderr de cada execução do opencode)
#   <outdir>/metrics.json  (tokens por fase)
#   <outdir>/code/         (app/, tests/, docs/ gerados, sem commit)

set -euo pipefail

SPEC="${1:-}"
OUTDIR="${2:-}"
INTERACTIVE=0
if [[ "${3:-}" == "--interactive" ]]; then INTERACTIVE=1; fi

if [[ -z "$SPEC" || -z "$OUTDIR" ]]; then
  echo "Uso: $0 <spec.md> <outdir> [--interactive]" >&2
  exit 1
fi

# Resolve SPEC e OUTDIR para caminhos absolutos ANTES de qualquer cd.
# O pipeline roda dentro de um clone temporário: caminhos relativos passariam
# a apontar para dentro do clone (e não para o diretório de onde o script
# foi chamado), quebrando a escrita dos logs e a cópia do código gerado.
abspath() {
  case "$1" in
    /*) printf '%s' "$1" ;;
    *)  printf '%s/%s' "$PWD" "$1" ;;
  esac
}
SPEC="$(abspath "$SPEC")"
OUTDIR="$(abspath "$OUTDIR")"

if [[ ! -f "$SPEC" ]]; then
  echo "Arquivo de spec não encontrado: $SPEC" >&2
  exit 1
fi

mkdir -p "$OUTDIR/logs" "$OUTDIR/code"

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
WORKDIR="$(mktemp -d "${TMPDIR:-/tmp}/solution-cooker.XXXXXX")"
trap 'rm -rf "$WORKDIR"' EXIT

# Clona o repo para um diretório de trabalho isolado.
# --no-hardlinks: um git gc/repack no clone não toca no object database original.
git clone --no-hardlinks "$REPO_ROOT" "$WORKDIR" >/dev/null 2>&1

# ---------------------------------------------------------------- agentes
# Em um projeto real, .opencode/ vive no MESMO branch do código e nada
# precisa ser feito aqui. No workshop os agentes estão nos branches de
# checkpoint (etapa-6/etapa-5) e o main não os tem — por isso o pipeline
# "puxa" os agentes de um branch de checkpoint. Force outro com:
#   COOKER_BRANCH=<branch> ./scripts/run-solution-cooker.sh ...
need_agents() {
  local dir="$1" a
  for a in interview task-create implementer reviewer tester auditor; do
    [[ -f "$dir/.opencode/agents/$a.md" ]] || return 1
  done
}

AGENT_SOURCE="$(git -C "$WORKDIR" rev-parse --abbrev-ref HEAD)"
if [[ -n "${COOKER_BRANCH:-}" ]]; then
  target=""
  for ref in "$COOKER_BRANCH" "origin/$COOKER_BRANCH"; do
    if git -C "$WORKDIR" rev-parse --verify "$ref" >/dev/null 2>&1; then
      target="$ref"; break
    fi
  done
  if [[ -z "$target" ]]; then
    echo "COOKER_BRANCH=$COOKER_BRANCH não existe no repositório" >&2
    exit 1
  fi
  git -C "$WORKDIR" checkout -B "$COOKER_BRANCH" "$target" >/dev/null 2>&1
  AGENT_SOURCE="$COOKER_BRANCH"
elif ! need_agents "$WORKDIR"; then
  for cand in etapa-6 etapa-5; do
    if git -C "$WORKDIR" rev-parse --verify "origin/$cand" >/dev/null 2>&1; then
      git -C "$WORKDIR" checkout -B "$cand" "origin/$cand" >/dev/null 2>&1
      if need_agents "$WORKDIR"; then AGENT_SOURCE="$cand"; break; fi
    fi
  done
fi

if ! need_agents "$WORKDIR"; then
  echo "Nenhum branch com os agentes necessários em .opencode/agents/" >&2
  echo "  testei: ${COOKER_BRANCH:-HEAD}, etapa-6, etapa-5" >&2
  exit 1
fi

cd "$WORKDIR"
echo "==> agentes carregados de: $AGENT_SOURCE"
echo "==> workdir isolado: $WORKDIR"

cp "$SPEC" "$WORKDIR/SPEC.md"

# ---------------------------------------------------------------- helpers
OPENCODE_BIN="${OPENCODE_BIN:-opencode}"

run_json() {
  # run_json <agent> <message> <logfile> [session id] [extra files...]
  local agent="$1"; shift
  local msg="$1"; shift
  local logfile="$1"; shift
  local sid="${1:-}"; shift || true
  local args=("$OPENCODE_BIN" run --standalone --auto --format json --agent "$agent")
  if [[ -n "$sid" ]]; then args+=(-s "$sid"); fi
  for f in "$@"; do args+=(--file "$f"); done
  args+=("$msg")
  if ! "${args[@]}" >> "$logfile" 2>>"${logfile%.json}.err"; then
    echo "   !! agente '$agent' terminou com erro (veja ${logfile%.json}.err)" >&2
  fi
}

session_id() {
  python3 -c "
import json,sys
ids=set()
for line in open(sys.argv[1]):
    line=line.strip()
    if not line: continue
    try:
        o=json.loads(line)
        ids.add(o.get('sessionID',''))
    except: pass
ids.discard('')
print(list(ids)[0] if ids else '')
" "$1"
}

has_question() {
  # retorna 0 se o log contém marcadores de pergunta
  grep -qE '❓|Q[0-9]+|Responda|sim para todos|confirmo' "$1" 2>/dev/null
}

auto_respond() {
  # auto_respond <agent> <session_id> <logfile> <answer>
  local agent="$1" sid="$2" logfile="$3" answer="$4"
  if ! "$OPENCODE_BIN" run --standalone --auto --format json --agent "$agent" -s "$sid" "$answer" \
      >> "$logfile" 2>>"${logfile%.json}.err"; then
    echo "   !! resposta automática ao agente '$agent' falhou (veja ${logfile%.json}.err)" >&2
  fi
}

# ---------------------------------------------------------------- 1. interview
echo "==> [1/4] interview"

LOG="$OUTDIR/logs/interview.json"
: > "$LOG"
run_json interview "Conduza a entrevista conforme SPEC.md anexado." "$LOG" "" "$WORKDIR/SPEC.md"
SID=$(session_id "$LOG")
if [[ -z "$SID" ]]; then
  echo "   !! nenhum sessionID no log do interview; as respostas automáticas" >&2
  echo "      vão abrir novas sessões. Veja ${LOG%.json}.err" >&2
fi

rounds=0
while [[ $rounds -lt 12 ]]; do
  if ! has_question "$LOG"; then break; fi
  rounds=$((rounds+1))
  if [[ $INTERACTIVE -eq 1 ]]; then
    read -rp "Resposta (Enter = 'sim para todos'): " ans
    ans="${ans:-sim para todos}"
  else
    ans="sim para todos"
  fi
  auto_respond interview "$SID" "$LOG" "$ans"
done
# confirmação final
auto_respond interview "$SID" "$LOG" "confirmo"

# ---------------------------------------------------------------- 2. task-create
echo "==> [2/4] task-create"
LOG="$OUTDIR/logs/task-create.json"
: > "$LOG"
SID2=$(session_id "$OUTDIR/logs/interview.json")
run_json task-create "Crie as tarefas em docs/tasks/ conforme o entendimento consolidado. Sugira a lista e aguarde meu OK." "$LOG" "$SID2"
# auto-responder OK
rounds=0
while [[ $rounds -lt 6 ]]; do
  if ! has_question "$LOG"; then break; fi
  rounds=$((rounds+1))
  if [[ $INTERACTIVE -eq 1 ]]; then
    read -rp "Resposta (Enter = 'OK'): " ans
    ans="${ans:-OK}"
  else
    ans="OK"
  fi
  auto_respond task-create "$SID2" "$LOG" "$ans"
done

# ---------------------------------------------------------------- 3. por task
echo "==> [3/4] implementer -> reviewer -> tester (por task)"
TASKS_DIR="$WORKDIR/docs/tasks"
if [[ -d "$TASKS_DIR" ]]; then
  for task in "$TASKS_DIR"/*.md; do
    [[ -e "$task" ]] || continue
    tname="$(basename "$task" .md)"
    echo "   -- task: $tname"

    # implementer (sessão isolada)
    L="$OUTDIR/logs/implementer-${tname}.json"; : > "$L"
    run_json implementer "Implemente a task $(basename "$task"). Leia a task em docs/tasks/$(basename "$task") e o AGENTS.md. Sem commit." "$L" "" "$task"
    # reviewer (sessão isolada)
    L="$OUTDIR/logs/reviewer-${tname}.json"; : > "$L"
    run_json reviewer "Revise as mudanças em app/ e tests/. Reporte achados em ordem de severidade com arquivo e linha." "$L"
    # tester (sessão isolada)
    L="$OUTDIR/logs/tester-${tname}.json"; : > "$L"
    run_json tester "Rode os testes (node --test tests/) e meça cobertura. Reporte resultados." "$L"
  done
fi

# ---------------------------------------------------------------- 4. auditor
echo "==> [4/4] auditor"
LOG="$OUTDIR/logs/auditor.json"
: > "$LOG"
run_json auditor "Audite o projeto com foco em segurança. Reporte achados por severidade (crítico, alto, médio, baixo) com arquivo e linha. Sugira correções." "$LOG"

# ---------------------------------------------------------------- copiar código
echo "==> copiando código gerado"
# Copia tudo do workdir (exceto .git, node_modules, .opencode) para code/
rsync -a --exclude='.git' --exclude='node_modules' --exclude='.opencode' "$WORKDIR/" "$OUTDIR/code/" 2>/dev/null || \
  (cd "$WORKDIR" && find . -path ./.git -prune -o -path ./node_modules -prune -o -path ./.opencode -prune -o -type f -print | while read -r f; do mkdir -p "$OUTDIR/code/$(dirname "$f")"; cp "$f" "$OUTDIR/code/$f"; done)

# ---------------------------------------------------------------- métricas
echo "==> agregando métricas"
python3 - "$OUTDIR" <<'PY'
import json, glob, os, sys
outdir=sys.argv[1]
logs=sorted(glob.glob(os.path.join(outdir,'logs','*.json')))
def tot(f):
    t={'in':0,'out':0,'reasoning':0,'steps':0,'duration_ms':0}
    ts=[]
    for line in open(f):
        line=line.strip()
        if not line: continue
        try: o=json.loads(line)
        except: continue
        if 'timestamp' in o and isinstance(o['timestamp'],(int,float)):
            ts.append(o['timestamp'])
        p=o.get('part',{})
        if p.get('type')=='step-finish':
            tk=p.get('tokens',{})
            t['in']+=tk.get('input',0); t['out']+=tk.get('output',0)
            t['reasoning']+=tk.get('reasoning',0); t['steps']+=1
    if ts:
        t['duration_ms']=max(ts)-min(ts)
    return t
metrics={}
for f in logs:
    metrics[os.path.basename(f)]=tot(f)
metrics['_total']={'in':sum(v['in'] for v in metrics.values()),
                   'out':sum(v['out'] for v in metrics.values()),
                   'reasoning':sum(v['reasoning'] for v in metrics.values()),
                   'steps':sum(v['steps'] for v in metrics.values())}
with open(os.path.join(outdir,'metrics.json'),'w') as fh:
    json.dump(metrics,fh,indent=2)
print("métricas salvas em", os.path.join(outdir,'metrics.json'))
PY

echo "==> pipeline concluído. Output em: $OUTDIR"