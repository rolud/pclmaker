#!/usr/bin/env bash
# Quality gate for the loop and for humans: lint + typecheck + test.
set -euo pipefail
cd "$(dirname "$0")/.."
pnpm check
