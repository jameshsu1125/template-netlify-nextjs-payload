#!/usr/bin/env bash
# 從 Backblaze B2 還原到「另一個」資料庫與 R2 bucket，由 .github/workflows/restore.yml 手動執行
# 目標已經有內容就停止，不會覆蓋使用中的網站
# 用法：restore.sh [備份檔名]，沒給就用最新的一份
set -euo pipefail
HERE="$(dirname "${BASH_SOURCE[0]}")"
source "$HERE/lib.sh"

require_env RESTORE_DATABASE_URL RESTORE_R2_BUCKET RESTORE_R2_ACCESS_KEY_ID RESTORE_R2_SECRET_ACCESS_KEY \
  B2_ENDPOINT B2_BUCKET B2_KEY_ID B2_APPLICATION_KEY
[[ -n "${RESTORE_R2_ENDPOINT:-}" ]] || require_env RESTORE_R2_ACCOUNT_ID
mask_database_url "$RESTORE_DATABASE_URL"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

s3_remote R2 Cloudflare "${RESTORE_R2_ENDPOINT:-https://${RESTORE_R2_ACCOUNT_ID:-}.r2.cloudflarestorage.com}" auto \
  "$RESTORE_R2_ACCESS_KEY_ID" "$RESTORE_R2_SECRET_ACCESS_KEY"
b2_remote

run_sql() { run_db_tool psql --no-psqlrc --quiet --set=ON_ERROR_STOP=1 --dbname="$RESTORE_DATABASE_URL" "$@"; }

name="${1:-}"
if [[ -z "$name" ]]; then
  run_rclone lsf "B2:$B2_BUCKET/database" --files-only --include '*.dump' >"$WORK_DIR/dumps.txt" || fail '讀取備份清單'
  # 檔名是 UTC 時間，排序後最後一個就是最新的
  name="$(sort "$WORK_DIR/dumps.txt" | tail -n 1)"
  [[ -n "$name" ]] || fail '找不到任何資料庫備份'
fi
[[ "$name" =~ ^[0-9]{8}T[0-9]{6}Z\.dump$ ]] || fail '備份檔名格式不對，例如 20260101T190000Z.dump'

# 全部檢查完才開始寫入
log '檢查還原目標'
run_rclone lsf "R2:$RESTORE_R2_BUCKET" --recursive --files-only >"$WORK_DIR/existing.txt" || fail '讀取目標 bucket'
[[ ! -s "$WORK_DIR/existing.txt" ]] || fail '目標 bucket 不是空的，請換一個空的 bucket'
log "下載資料庫備份：$name"
run_rclone copyto "B2:$B2_BUCKET/database/$name" "$WORK_DIR/$name" || fail '下載資料庫備份'
run_db_tool pg_restore --list "$WORK_DIR/$name" >/dev/null || fail '備份檔無法讀取'

# 剛部署好的網站已經有空的資料表，清掉後改用備份裡的版本；任何一張表有資料就會停止
log '還原資料庫'
run_sql --file="$HERE/prepare-target.sql" || fail '目標資料庫不是空的，或沒有寫入權限'
run_db_tool pg_restore --no-owner --no-acl --exit-on-error --single-transaction \
  --dbname="$RESTORE_DATABASE_URL" "$WORK_DIR/$name" || fail '還原資料庫'
run_sql --file="$HERE/reset-sequences.sql" || fail '重設序號'

log '還原圖片與附件'
run_rclone copy "B2:$B2_BUCKET/media" "R2:$RESTORE_R2_BUCKET" --checksum --fast-list || fail '還原圖片與附件'
log '完成'
