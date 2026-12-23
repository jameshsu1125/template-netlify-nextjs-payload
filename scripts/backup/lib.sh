# shellcheck shell=bash
# backup.sh 與 restore.sh 共用。repo 可能是公開的，執行紀錄不能出現檔名、連線字串或資料內容

log() { echo "[backup] $*"; }
fail() {
  echo "[backup] 失敗：$*" >&2
  exit 1
}

# 只檢查有沒有值，不輸出內容
require_env() {
  local name missing=()
  for name in "$@"; do [[ -n "${!name:-}" ]] || missing+=("$name"); done
  ((${#missing[@]} == 0)) || fail "缺少設定 ${missing[*]}"
}

# GitHub 只會遮住完整的連線字串，錯誤訊息裡單獨出現的主機與密碼要另外遮
mask_database_url() {
  [[ "${GITHUB_ACTIONS:-}" == 'true' ]] || return 0
  local rest="${1#*://}" credentials host
  credentials="${rest%%@*}"
  host="${rest#*@}"
  host="${host%%[/:?]*}"
  [[ -z "$host" ]] || echo "::add-mask::$host"
  [[ "$credentials" != *:* ]] || echo "::add-mask::${credentials#*:}"
}

# 用環境變數設定 rclone 的遠端，不產生含金鑰的設定檔
# 用法：s3_remote <名稱> <provider> <endpoint> <region> <key id> <secret>
s3_remote() {
  local prefix="RCLONE_CONFIG_$1"
  export "${prefix}_TYPE=s3" "${prefix}_PROVIDER=$2" "${prefix}_ENDPOINT=$3" "${prefix}_REGION=$4"
  export "${prefix}_ACCESS_KEY_ID=$5" "${prefix}_SECRET_ACCESS_KEY=$6"
  # 金鑰只限單一 bucket，沒有查詢或建立 bucket 的權限
  export "${prefix}_NO_CHECK_BUCKET=true"
}

# rclone 的錯誤訊息含檔名，所以寫進暫存檔，只印出錯誤代碼
run_rclone() {
  local errors="$WORK_DIR/rclone.log"
  : >"$errors"
  if ! rclone "$@" --config /dev/null --log-file "$errors" --log-level ERROR; then
    grep -oE 'StatusCode: [0-9]+|api error [A-Za-z0-9]+|no such host|connection refused|i/o timeout' "$errors" |
      sort | uniq -c >&2 || true
    return 1
  fi
}

# 資料庫工具的錯誤訊息可能帶出資料內容（DETAIL、CONTEXT、COPY 的原因），只印出錯誤本身
run_db_tool() {
  local errors="$WORK_DIR/db.log"
  if ! "$@" 2>"$errors"; then
    grep -E 'error:|ERROR:|FATAL:' "$errors" | grep -vE 'DETAIL|CONTEXT' |
      sed -E 's/(COPY failed for table "[^"]+").*/\1/' >&2 || true
    return 1
  fi
}

# B2 的 endpoint 是 s3.<region>.backblazeb2.com
b2_remote() {
  local host="${B2_ENDPOINT#*://}" region
  region="$(cut -d. -f2 <<<"$host")"
  [[ "$B2_ENDPOINT" == *://* ]] || B2_ENDPOINT="https://$B2_ENDPOINT"
  s3_remote B2 Other "$B2_ENDPOINT" "$region" "$B2_KEY_ID" "$B2_APPLICATION_KEY"
}
