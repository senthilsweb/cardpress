#!/usr/bin/env bash
# Checks scripts/docs-only.sh.
set -euo pipefail
script="$(cd "$(dirname "$0")" && pwd)/docs-only.sh"
check() { local want="$1"; shift; local got; got="$(printf '%s\n' "$@" | "$script")"; [ "$got" = "$want" ] || { echo "want $want, got $got ($*)" >&2; exit 1; }; }

check true  README.md mkdocs.yml docs/chat.md openspec/changes/x/tasks.md scripts/record-demo/README.md
check false docs/chat.md main.go
check false internal/content/writing/post.md            # words the app is built with
check false web/guide/pages/start.md
check false .github/workflows/ci.yml
check false scripts/deploy-fly.sh
check false ""                                          # nothing known to have changed
echo "docs-only: all checks passed"
