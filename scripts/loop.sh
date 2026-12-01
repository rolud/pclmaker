#!/usr/bin/env bash
# Plan/build loop: runs Claude Code headlessly, one fresh context per iteration.
#
#   ./scripts/loop.sh [plan|build] [max_iterations] [--allow-dirty]
#
# Defaults: build with 10 iterations, plan with 1.
# Env:
#   CLAUDE_MODEL  model alias or ID (default: opus)
#   CLAUDE_FLAGS  replaces the default permission flags, parsed as shell words, e.g.
#                 CLAUDE_FLAGS='--allowedTools "Read" "Bash(pnpm:*)"'
#                 Use --dangerously-skip-permissions ONLY inside a container or devcontainer.
# Stops when: max iterations reached; .loop-stop exists (printed, deleted, exit 0);
# no actionable "- [ ]" task is left in IMPLEMENTATION_PLAN.md (MANUAL/BLOCKED don't count);
# or 2 consecutive iterations make no new commit (exit 2, "stuck"). Never pushes.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

usage() {
  sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
  exit "${1:-1}"
}

MODE=""
MAX=""
ALLOW_DIRTY=0
for arg in "$@"; do
  case "$arg" in
    plan | build)
      [[ -z "$MODE" ]] || usage
      MODE="$arg"
      ;;
    --allow-dirty) ALLOW_DIRTY=1 ;;
    -h | --help) usage 0 ;;
    *)
      if [[ "$arg" =~ ^[1-9][0-9]*$ && -z "$MAX" ]]; then MAX="$arg"; else usage; fi
      ;;
  esac
done
MODE="${MODE:-build}"
if [[ -z "$MAX" ]]; then
  if [[ "$MODE" == "plan" ]]; then MAX=1; else MAX=10; fi
fi

for cmd in claude pnpm git; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "loop: '$cmd' not found on PATH" >&2; exit 1; }
done

PROMPT_FILE="PROMPT_${MODE}.md"
PLAN_FILE="IMPLEMENTATION_PLAN.md"
STOP_FILE=".loop-stop"
LOG_DIR=".loop-logs"
[[ -f "$PROMPT_FILE" ]] || { echo "loop: $PROMPT_FILE missing" >&2; exit 1; }
mkdir -p "$LOG_DIR"

MODEL="${CLAUDE_MODEL:-opus}"
if [[ -n "${CLAUDE_FLAGS:-}" ]]; then
  eval "PERM_FLAGS=($CLAUDE_FLAGS)"
else
  PERM_FLAGS=(
    --allowedTools
    "Read" "Edit" "Write" "Glob" "Grep"
    "Bash(pnpm:*)" "Bash(node:*)" "Bash(./scripts/check.sh)"
    "Bash(git add:*)" "Bash(git commit:*)" "Bash(git status:*)" "Bash(git diff:*)" "Bash(git log:*)"
  )
fi

CHILD=""
on_interrupt() {
  echo
  echo "loop: interrupted"
  [[ -n "$CHILD" ]] && kill "$CHILD" 2>/dev/null || true
  exit 130
}
trap on_interrupt INT TERM

check_stop_file() {
  if [[ -f "$STOP_FILE" ]]; then
    echo "loop: $STOP_FILE found:"
    cat "$STOP_FILE"
    rm -f "$STOP_FILE"
    exit 0
  fi
}

# Unchecked tasks in the "## Tasks" section that the agent can do (not MANUAL/BLOCKED).
actionable_tasks() {
  [[ -f "$PLAN_FILE" ]] || { echo 0; return; }
  awk '
    /^## / { in_tasks = ($0 ~ /^## Tasks/) }
    in_tasks && /^[[:space:]]*- \[ \]/ && !/- \[ \] (MANUAL|BLOCKED):/ { n++ }
    END { print n + 0 }
  ' "$PLAN_FILE"
}

head_sha() { git rev-parse --verify --quiet HEAD || echo none; }

no_commit_streak=0
for ((i = 1; i <= MAX; i++)); do
  check_stop_file

  if [[ "$MODE" == "build" ]]; then
    if [[ "$(actionable_tasks)" -eq 0 ]]; then
      echo "loop: no actionable unchecked tasks in $PLAN_FILE. Done (run './scripts/loop.sh plan' after manual steps)."
      exit 0
    fi
    if [[ "$ALLOW_DIRTY" -eq 0 && -n "$(git status --porcelain)" ]]; then
      echo "loop: working tree is dirty; commit or stash, or pass --allow-dirty" >&2
      git status --short >&2
      exit 1
    fi
  fi

  log="$LOG_DIR/$(date +%Y%m%dT%H%M%S)-$MODE-$i.jsonl"
  before="$(head_sha)"
  start=$SECONDS

  status=0
  claude -p --output-format stream-json --verbose --model "$MODEL" "${PERM_FLAGS[@]}" \
    <"$PROMPT_FILE" >"$log" 2>&1 &
  CHILD=$!
  wait "$CHILD" || status=$?
  CHILD=""

  after="$(head_sha)"
  subject="$(git log -1 --format=%s 2>/dev/null || echo '-')"
  printf 'loop: iter %d/%d | %s | %ds | exit %d | last commit: %s\n' \
    "$i" "$MAX" "$MODE" "$((SECONDS - start))" "$status" "$subject"

  if [[ "$after" == "$before" ]]; then
    no_commit_streak=$((no_commit_streak + 1))
  else
    no_commit_streak=0
  fi

  check_stop_file

  if [[ "$no_commit_streak" -ge 2 ]]; then
    echo "loop: stuck: 2 consecutive iterations without a new commit (see $LOG_DIR/)" >&2
    exit 2
  fi
done

echo "loop: reached $MAX iteration(s)"
