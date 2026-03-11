#!/usr/bin/env bash
# post-edit-check.sh — PostToolUse hook orchestrator
# Runs after every Edit/Write tool call on .ts/.tsx files

set -euo pipefail

FILE_PATH="${1:-}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# Only process TS/TSX files
if [[ -z "$FILE_PATH" ]] || [[ "$FILE_PATH" != *.ts && "$FILE_PATH" != *.tsx ]]; then
  exit 0
fi

# Resolve to absolute path
if [[ "$FILE_PATH" != /* ]]; then
  FILE_PATH="$PROJECT_DIR/$FILE_PATH"
fi

# Don't process non-existent files
if [[ ! -f "$FILE_PATH" ]]; then
  exit 0
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🔍 Post-Edit Checks: $(basename "$FILE_PATH")"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

ERRORS=0
WARNINGS=0

# ── 1. Security Check ──────────────────────────────────
echo ""
echo "▶ Güvenlik Taraması..."
SEC_OUTPUT=$(node "$SCRIPT_DIR/check-security.js" "$FILE_PATH" 2>&1)
if echo "$SEC_OUTPUT" | grep -q "\[HATA\]"; then
  echo "$SEC_OUTPUT"
  ERRORS=$((ERRORS + 1))
elif echo "$SEC_OUTPUT" | grep -q "\[UYARI\]"; then
  echo "$SEC_OUTPUT"
  WARNINGS=$((WARNINGS + 1))
else
  echo "  ✓ Güvenlik sorunları bulunamadı"
fi

# ── 2. Context Check ───────────────────────────────────
echo ""
echo "▶ Bağlam / Logic Kontrolü..."
CTX_OUTPUT=$(node "$SCRIPT_DIR/check-context.js" "$FILE_PATH" 2>&1)
if echo "$CTX_OUTPUT" | grep -q "\[HATA\]\|\[UYARI\]"; then
  echo "$CTX_OUTPUT"
  WARNINGS=$((WARNINGS + 1))
else
  echo "  ✓ Bağlam sorunları bulunamadı"
fi

# ── 3. Lint Check ──────────────────────────────────────
echo ""
echo "▶ ESLint Kontrolü..."
LINT_OUTPUT=$(bash "$SCRIPT_DIR/check-lint.sh" "$FILE_PATH" 2>&1)
if [[ -n "$LINT_OUTPUT" ]]; then
  echo "$LINT_OUTPUT"
  WARNINGS=$((WARNINGS + 1))
else
  echo "  ✓ Lint sorunları bulunamadı"
fi

# ── 4. TypeScript Check (project-wide, throttled) ──────
# Only run tsc every 10 edits to avoid slowdown
TSC_COUNTER_FILE="/tmp/kurs_tsc_counter"
COUNT=1
if [[ -f "$TSC_COUNTER_FILE" ]]; then
  COUNT=$(cat "$TSC_COUNTER_FILE")
  COUNT=$((COUNT + 1))
fi
echo "$COUNT" > "$TSC_COUNTER_FILE"

if (( COUNT % 5 == 0 )); then
  echo ""
  echo "▶ TypeScript Kontrolü (proje geneli)..."
  TSC_OUTPUT=$(bash "$SCRIPT_DIR/check-types.sh" "$PROJECT_DIR" 2>&1)
  if [[ -n "$TSC_OUTPUT" ]]; then
    echo "$TSC_OUTPUT"
    ERRORS=$((ERRORS + 1))
  else
    echo "  ✓ TypeScript hataları bulunamadı"
  fi
fi

# ── Summary ────────────────────────────────────────────
echo ""
if (( ERRORS > 0 )); then
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  ❌ $ERRORS hata, $WARNINGS uyarı bulundu"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  exit 1
elif (( WARNINGS > 0 )); then
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  ⚠️  $WARNINGS uyarı (düzeltilmesi önerilir)"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
else
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  ✅ Tüm kontroller geçti"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
fi
