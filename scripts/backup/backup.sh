#!/usr/bin/env bash
# 把資料庫與 R2 檔案備份到 Backblaze B2，由 .github/workflows/backup.yml 每兩週執行
# 需要 psql、pg_dump、pg_restore（版本不能比伺服器舊）與 rclone
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

require_env BACKUP_DATABASE_URL R2_BUCKET BACKUP_R2_ACCESS_KEY_ID BACKUP_R2_SECRET_ACCESS_KEY \
  B2_ENDPOINT B2_BUCKET B2_KEY_ID B2_APPLICATION_KEY
[[ -n "${R2_ENDPOINT:-}" ]] || require_env R2_ACCOUNT_ID
mask_database_url "$BACKUP_DATABASE_URL"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

# 後台「網站設定」的開關只影響排程，手動執行一律備份。
# 讀不到時照常備份，避免因為設定出錯而一直沒有備份；沒存過設定時沒有資料列，也視為開啟
if [[ "${BACKUP_SCHEDULED:-}" == 'true' ]]; then
  enabled="$(run_db_tool psql --no-psqlrc --quiet --tuples-only --no-align --dbname="$BACKUP_DATABASE_URL" \
    --command='SELECT backup_enabled FROM site_settings LIMIT 1')" || log '警告：讀不到後台的備份開關，照常備份'
  if [[ "${enabled:-}" == 'f' ]]; then
    log '後台已關閉定期備份，這次略過'
    exit 0
  fi
fi

s3_remote R2 Cloudflare "${R2_ENDPOINT:-https://${R2_ACCOUNT_ID:-}.r2.cloudflarestorage.com}" auto \
  "$BACKUP_R2_ACCESS_KEY_ID" "$BACKUP_R2_SECRET_ACCESS_KEY"
b2_remote

# 先匯出資料庫再複製檔案：匯出後才上傳的檔案只會多出來，不會讓備份裡的內容缺檔
log '匯出資料庫'
name="$(date -u +%Y%m%dT%H%M%SZ).dump"
# Netlify 的唯讀帳號讀不到序號的目前值，所以略過；還原時依各表最大的 id 重設
run_db_tool pg_dump --format=custom --no-owner --no-acl --exclude-table-data='public.*_seq' \
  --file="$WORK_DIR/$name" --dbname="$BACKUP_DATABASE_URL" || fail '匯出資料庫'
# 沒有資料的備份不算成功，例如連到錯的資料庫
run_db_tool pg_restore --list "$WORK_DIR/$name" >"$WORK_DIR/contents.txt" || fail '備份檔無法讀取'
grep -q 'TABLE DATA public payload_migrations ' "$WORK_DIR/contents.txt" || fail '備份檔裡沒有網站的資料表'

log '上傳資料庫備份'
run_rclone copyto "$WORK_DIR/$name" "B2:$B2_BUCKET/database/$name" || fail '上傳資料庫備份'

# 用 copy 不用 sync：網站上刪掉的檔案仍留在備份裡
log '複製圖片與附件'
run_rclone copy "R2:$R2_BUCKET" "B2:$B2_BUCKET/media" --checksum --fast-list || fail '複製圖片與附件'

# 監控服務太久沒收到通知就會提醒，排程被 GitHub 停用時也會發現
if [[ -n "${BACKUP_PING_URL:-}" ]]; then
  curl -fsS -m 10 --retry 3 -o /dev/null "$BACKUP_PING_URL" 2>/dev/null || log '警告：備份已完成，但通知監控服務失敗'
fi
log "完成：$name"
