#!/usr/bin/env bash
# 在 GitHub Actions 的 ubuntu 上安裝備份工具，不要在自己的電腦執行
set -euo pipefail

# 不能比 Netlify 的資料庫舊（2026-12-23 查到是 18.7），否則 pg_dump 會拒絕匯出
PG_VERSION=18
RCLONE_VERSION=1.76.1
RCLONE_SHA256=4518e2fe43af85d241153f03e85e0fc16f52d89c07425fc500cfa23b8b59d108

sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
sudo apt-get install -y -qq "postgresql-client-$PG_VERSION" >/dev/null
echo "/usr/lib/postgresql/$PG_VERSION/bin" >>"$GITHUB_PATH"

package="$RUNNER_TEMP/rclone.deb"
curl -fsSL --retry 3 -o "$package" \
  "https://downloads.rclone.org/v$RCLONE_VERSION/rclone-v$RCLONE_VERSION-linux-amd64.deb"
echo "$RCLONE_SHA256  $package" | sha256sum --check --quiet
sudo dpkg -i "$package" >/dev/null
