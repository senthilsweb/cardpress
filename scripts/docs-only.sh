#!/usr/bin/env bash
# Reads changed file names, one a line, and prints true when every one is documentation, else false.
# CI skips the tests on true. No names at all counts as false, so a doubt runs the tests.
set -euo pipefail
any=false
while IFS= read -r file || [ -n "$file" ]; do
  [ -n "$file" ] || continue
  any=true
  case "$file" in
    README.md|mkdocs.yml|docs/*|openspec/*) ;;
    scripts/*/README.md) ;;
    *) echo false; exit 0 ;;
  esac
done
echo "$any"
