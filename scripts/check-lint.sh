#!/usr/bin/env bash
# check-lint.sh — ESLint dosya kontrolü
# Kullanım: bash check-lint.sh <dosya-yolu>

FILE_PATH="${1:-}"

if [[ -z "$FILE_PATH" ]] || [[ ! -f "$FILE_PATH" ]]; then
  exit 0
fi

# Navigate to project root (find package.json)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_DIR" || exit 0

# Run ESLint on the specific file
LINT_OUTPUT=$(npx --yes eslint "$FILE_PATH" --format compact --max-warnings=0 2>&1 | head -30)

if [[ -z "$LINT_OUTPUT" ]]; then
  exit 0
fi

# Filter only actual warnings/errors (skip info messages)
FILTERED=$(echo "$LINT_OUTPUT" | grep -E "Warning|Error|warning|error" | head -15)

if [[ -z "$FILTERED" ]]; then
  exit 0
fi

echo "  ⚠️  ESLint uyarıları:"
echo "$FILTERED" | while IFS= read -r line; do
  echo "     └─ $line"
done
