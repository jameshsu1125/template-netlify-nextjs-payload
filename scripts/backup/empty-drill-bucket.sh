#!/usr/bin/env bash
# 清空還原演練用的 bucket，只由 restore-drill.yml 在還原成功後執行
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

require_env LIVE_R2_BUCKET RESTORE_R2_BUCKET RESTORE_R2_ACCESS_KEY_ID RESTORE_R2_SECRET_ACCESS_KEY
[[ "$RESTORE_R2_BUCKET" != "$LIVE_R2_BUCKET" ]] || fail '演練的 bucket 和網站使用的相同，不會清空'
[[ -n "${RESTORE_R2_ENDPOINT:-}" ]] || require_env RESTORE_R2_ACCOUNT_ID

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT
s3_remote R2 Cloudflare "${RESTORE_R2_ENDPOINT:-https://${RESTORE_R2_ACCOUNT_ID:-}.r2.cloudflarestorage.com}" auto \
  "$RESTORE_R2_ACCESS_KEY_ID" "$RESTORE_R2_SECRET_ACCESS_KEY"
run_rclone delete "R2:$RESTORE_R2_BUCKET" || fail '清空演練用的 bucket'
log '已清空演練用的 bucket'
