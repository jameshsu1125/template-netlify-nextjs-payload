#!/usr/bin/env bash
# 建立備份專用的 B2 金鑰，直接存進 GitHub Secrets。由使用者自己在終端機執行，需要 jq 與已登入的 gh
# 主金鑰只在這次執行中使用，不會存檔或顯示
set -euo pipefail

API_URL="${B2_API_URL:-https://api.backblazeb2.com}"
fail() {
  echo "失敗：$*" >&2
  exit 1
}

for tool in curl jq gh; do command -v "$tool" >/dev/null || fail "找不到 $tool"; done
repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)" || fail 'gh 沒有登入，或這裡不是 GitHub repo'
echo "金鑰會存到 $repo 的 GitHub Secrets"

while read -rp 'B2 bucket 名稱（自己取的名稱，不是 Endpoint）：' bucket; do
  # B2 的名稱只能有英文、數字和連字號，貼成 Endpoint 時會有句點
  [[ "$bucket" =~ ^[A-Za-z0-9-]+$ ]] && break
  echo '這不是 bucket 名稱。請到 B2 後台的 Buckets 頁面複製最上方的名稱'
done
read -rp 'Master Application Key 的 keyID：' master_id
read -rsp 'Master Application Key 的 applicationKey（不會顯示）：' master_key
echo
[[ -n "$bucket" && -n "$master_id" && -n "$master_key" ]] || fail '三個值都要填'

# 帳密與 token 從標準輸入交給 curl，不會出現在程序清單
auth="$(printf 'user = "%s:%s"\n' "$master_id" "$master_key" |
  curl -sS --config - "$API_URL/b2api/v3/b2_authorize_account")" || fail '連不到 B2'
unset master_key
token="$(jq -r '.authorizationToken // empty' <<<"$auth")"
[[ -n "$token" ]] || fail "B2 登入失敗（$(jq -r '.code // "未知錯誤"' <<<"$auth")）"
account="$(jq -r .accountId <<<"$auth")"
storage_url="$(jq -r .apiInfo.storageApi.apiUrl <<<"$auth")"
endpoint="$(jq -r .apiInfo.storageApi.s3ApiUrl <<<"$auth")"

# 用法：call_b2 <API 名稱> <JSON>
call_b2() {
  local response code
  response="$(printf 'header = "Authorization: %s"\n' "$token" |
    curl -sS --config - --data "$2" "$storage_url/b2api/v3/$1")" || fail "$1 連線失敗"
  code="$(jq -r '.code // empty' <<<"$response")"
  [[ -z "$code" ]] || fail "$1（$code）"
  printf '%s' "$response"
}

info="$(call_b2 b2_list_buckets "$(jq -n --arg a "$account" --arg b "$bucket" '{accountId: $a, bucketName: $b}')")"
info="$(jq '.buckets[0] // empty' <<<"$info")"
[[ -n "$info" ]] || fail '找不到這個 bucket'
bucket_id="$(jq -r .bucketId <<<"$info")"
[[ "$(jq -r .bucketType <<<"$info")" == allPrivate ]] || fail 'bucket 不是 Private，請先到 B2 後台修改'
lock="$(jq -r '.fileLockConfiguration.value | if .isFileLockEnabled then "\(.defaultRetention.period.duration // 0) \(.defaultRetention.period.unit // "")" else "off" end' <<<"$info")"
echo "Object Lock 預設保留：$lock"
[[ "$lock" != off && "$lock" != 0* ]] || echo '警告：沒有啟用 Object Lock 或沒有設定預設保留期'

# 只清理資料庫備份；media/ 是仍在使用的檔案，不能過期
if [[ "$(jq '.lifecycleRules | length' <<<"$info")" == 0 ]]; then
  call_b2 b2_update_bucket "$(jq -n --arg a "$account" --arg b "$bucket_id" '{accountId: $a, bucketId: $b,
    lifecycleRules: [{fileNamePrefix: "database/", daysFromUploadingToHiding: 30, daysFromHidingToDeleting: 1}]}')" >/dev/null
  echo '已設定：資料庫備份保留約 30 天'
else
  echo '警告：bucket 已有 Lifecycle 規則，沒有更動。請確認規則不會套用到 media/'
fi

# 不含 deleteFiles，金鑰外洩時也不能永久刪除備份
key="$(call_b2 b2_create_key "$(jq -n --arg a "$account" --arg b "$bucket_id" '{accountId: $a, bucketId: $b,
  keyName: "site-backup", capabilities: ["listBuckets", "listFiles", "readFiles", "writeFiles"]}')")"

save() { printf '%s' "$2" | gh secret set "$1" --repo "$repo" >/dev/null || fail "無法儲存 $1"; }
save B2_ENDPOINT "$endpoint"
save B2_BUCKET "$bucket"
save B2_KEY_ID "$(jq -r .applicationKeyId <<<"$key")"
save B2_APPLICATION_KEY "$(jq -r .applicationKey <<<"$key")"
echo '完成：已存入 B2_ENDPOINT、B2_BUCKET、B2_KEY_ID、B2_APPLICATION_KEY'
