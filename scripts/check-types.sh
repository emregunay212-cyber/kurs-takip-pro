#!/usr/bin/env bash
# check-types.sh — TypeScript proje geneli kontrol
# Kullanım: bash check-types.sh <proje-dizini>

PROJECT_DIR="${1:-$(pwd)}"

cd "$PROJECT_DIR" || exit 0

# Run tsc --noEmit, capture only errors (ignore "Starting compilation" info lines)
TSC_OUTPUT=$(npx --yes tsc --noEmit 2>&1 | grep -v "^$" | grep -v "^[[:space:]]*$" | head -50)

if [[ -z "$TSC_OUTPUT" ]]; then
  exit 0
fi

# Check if there are actual errors
if echo "$TSC_OUTPUT" | grep -qE "error TS[0-9]+"; then
  echo "  ❌ TypeScript hataları:"
  echo "$TSC_OUTPUT" | grep -E "error TS[0-9]+" | head -20 | while IFS= read -r line; do
    echo "     └─ $line"
  done
  exit 1
fi
