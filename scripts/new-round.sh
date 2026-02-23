#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 <運動|睡眠|栄養> <通説名>"
  exit 1
fi

DOMAIN="$1"
shift
CLAIM="$*"

BASE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TEMPLATE="$BASE_DIR/templates/round-template.md"
ROUNDS_DIR="$BASE_DIR/rounds"
mkdir -p "$ROUNDS_DIR"

DATE_STR="$(date +%F)"
ROUND_ID="$(date +%Y%m%d-%H%M%S)"
OUT_FILE="$ROUNDS_DIR/${ROUND_ID}_${CLAIM}.md"

sed \
  -e "s/{{ROUND_ID}}/${ROUND_ID}/g" \
  -e "s/{{DOMAIN}}/${DOMAIN}/g" \
  -e "s/{{CLAIM}}/${CLAIM}/g" \
  -e "s/{{DATE}}/${DATE_STR}/g" \
  "$TEMPLATE" > "$OUT_FILE"

echo "Created: $OUT_FILE"

