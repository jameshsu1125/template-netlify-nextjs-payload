# 設定導覽：從模板建立新網站

給 AI 代理一步一步帶使用者完成設定。專案規則與陷阱以 [AGENTS.md](AGENTS.md) 為準，本檔只寫設定順序與做法。

## 帶領方式

- **一次一步。** 說明這一步要做什麼、誰來做，做完核對「完成條件」，等使用者確認後才進下一步。
- **先盤點。** 接手時先問使用者做到哪裡，或逐一核對各步的完成條件，從第一個沒完成的步驟開始。
- **金鑰由使用者自己填**到 `.env.local` 或 Netlify，不要請使用者貼到對話裡，也不要讀出 `.env*` 的值。
- **先取得同意**再建立雲端資源、部署、commit、push。
- 每步的「記下」是後面步驟要用的值，請使用者自己保存；要寫進 repo 的只有 `wrangler.toml` 的 Worker 名稱與 Netlify 網址。
- 這個 repo 是公開模板：客戶名稱、網域、帳號 ID 不要寫進模板本身，只寫進從模板建立的新 repo。

## 進度總覽

| 步驟 | 內容                       | 誰做             | 產出                   |
| :--- | :------------------------- | :--------------- | :--------------------- |
| 1    | 從模板建立新 repo          | 使用者           | 新 repo                |
| 2    | 本機啟動                   | AI               | 本機網站與管理員帳號   |
| 3    | 改網站名稱、圖示、套件名稱 | AI               | commit                 |
| 4    | 建立 R2 bucket 與金鑰      | 使用者           | 四個 `R2_` 值          |
| 5    | 建立 Netlify 站台並部署    | 使用者，AI 協助  | Netlify 網址           |
| 6    | 部署後台 Worker            | AI，使用者先登入 | 後台網址               |
| 7    | 設定 Cloudflare Access     | 使用者           | 團隊網域、AUD          |
| 8    | 設定登入變數並重新部署     | 使用者           | 能登入後台             |
| 9    | R2 CORS 加上後台網址       | 使用者           | 後台能上傳             |
| 10   | 驗收                       | 使用者，AI 核對  | 發布、上傳、登出都正常 |
| 11   | 自訂網域與開放收錄（選用） | 使用者           | 正式網址               |

## 1. 從模板建立新 repo

- 在 GitHub 用這個模板建立新 repo（模板 repo 的「Use this template」，或複製後推到新 repo），clone 到本機。
- **完成條件：** 本機有新 repo，`git remote -v` 指向新 repo。

## 2. 本機啟動

1. `nvm use`。Node 版本看 `.nvmrc`；Node 27 預覽版會讓所有頁面回 500。
2. `npm install`。
3. `cp .env.example .env.local`。本機只需要 `PAYLOAD_SECRET`，其他留空：資料庫已填好本機的，R2 留空時檔案存在 `.data/media`，登入變數本機用不到。
4. 產生 `PAYLOAD_SECRET` 並直接寫進檔案，不顯示在畫面上（macOS 的 `sed`）：

   ```bash
   sed -i '' "s/^PAYLOAD_SECRET=$/PAYLOAD_SECRET=$(openssl rand -hex 32)/" .env.local
   ```

5. `npm run dev`，開 http://localhost:3000/admin ，用 email 與密碼建立第一個帳號，它會是管理員。

- **完成條件：** 前台 http://localhost:3000 有畫面，能登入本機後台。

## 3. 改網站名稱、圖示、套件名稱

- `src/settings/site.ts`：網站名稱、描述、語言、時區、主選單、主題（主題可選的值見 [src/settings/README.md](src/settings/README.md)）。
- `public/img/`：換掉 `favicon.ico`、`apple-touch-icon.jpg`。
- `package.json` 的 `name`。
- 改完執行 `npm run lint`、`npm run typecheck`，開瀏覽器確認。
- **完成條件：** 前台顯示新名稱與圖示，檢查都通過；經使用者同意後 commit。

## 4. 建立 R2 bucket 與金鑰

在 Cloudflare 後台由使用者操作：

1. 建立 R2 bucket。**不要開公開存取**（r2.dev 網址和自訂網域都不要開）。下載一律經過網站的權限檢查。
2. bucket 的 Settings → CORS Policy 貼上下面的內容。後台網址第 9 步才會有，現在先只放 localhost：

   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000"],
       "AllowedMethods": ["PUT"],
       "AllowedHeaders": ["content-type", "if-none-match"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. 建立 R2 API Token：權限 Object Read & Write，範圍只選這個 bucket。
4. 使用者自己把四個值填進 `.env.local`：`R2_ACCOUNT_ID`（Cloudflare 帳號 ID）、`R2_BUCKET`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY`。四個都有值才會啟用 R2。

- **記下：** 四個 `R2_` 值，第 5 步要填到 Netlify。
- **完成條件：** 重新 `npm run dev` 後，從本機**後台畫面**上傳一個檔案，Cloudflare 的 bucket 裡看得到它。要從後台畫面測，用腳本上傳測不到瀏覽器直傳的路徑。

## 5. 建立 Netlify 站台並部署

1. 建立 Netlify 站台，需要點數制（Credit-based）方案，免費方案可用。
   - **連結 GitHub repo（建議）：** 從 Netlify 匯入新 repo，建置設定由 `netlify.toml` 提供，不用另外填。之後 push 到正式分支就會自動部署。**這種方式尚未實測**，第一次部署後要確認建置紀錄有跑 `npm run migrate`。
   - **用 CLI（已實測）：** `netlify deploy --remote --prod`，在 Netlify 上建置。這會上傳整個資料夾，先確認不含 `.env*`。不要在 Mac 上建置後上傳本機成品，`sharp` 是分平台的原生套件。
2. 設定環境變數：

   | 變數                                                        | 值                               | 勾選「Contains secret values」                                  |
   | :---------------------------------------------------------- | :------------------------------- | :-------------------------------------------------------------- |
   | `PAYLOAD_SECRET`                                            | 新的長隨機字串，不要沿用本機的值 | 文件沒有規定，未實測                                            |
   | `R2_ACCOUNT_ID`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY` | 第 4 步的值                      | 勾選                                                            |
   | `R2_BUCKET`                                                 | 第 4 步的值                      | **不要勾**，常見名稱會被金鑰掃描誤判，部署只顯示 `exit code: 2` |

   `PAYLOAD_SECRET` 請使用者在自己的終端機執行 `openssl rand -hex 32`，把結果直接貼進 Netlify。`NETLIFY_DB_URL` 由 Netlify 自動提供，不要自己設。

3. 部署。第一次會自動建立資料庫，之後每次部署都先套用 migration 再建置。

- **記下：** Netlify 網址（`https://<站台>.netlify.app`）。
- **完成條件：** Netlify 網址的前台有畫面。直接開它的 `/admin` 進不了後台是正常的，正式環境沒有密碼登入。

## 6. 部署後台 Worker

後台網址是一個 Cloudflare Worker，Access 確認身分後把請求轉到 Netlify。

1. 使用者執行 `npx wrangler login`，在瀏覽器登入 Cloudflare。
2. 改 `cloudflare/admin-proxy/wrangler.toml`：`name` 換成這個網站的名稱，`ORIGIN` 換成第 5 步的 Netlify 網址（結尾不加 `/`）。
3. 經使用者同意後執行：

   ```bash
   npx wrangler deploy --config cloudflare/admin-proxy/wrangler.toml
   ```

4. 決定後台網址：
   - **沒有網域：** 用 Worker 的 `https://<name>.<帳號子網域>.workers.dev`。帳號第一次部署 Worker 時，部署工具會用專案名稱自動註冊 `<帳號子網域>`，整個 Cloudflare 帳號共用；想自訂要先到 Cloudflare 的 Workers & Pages 設定。
   - **有網域：** 見第 11 步，可以之後再換。

- **記下：** 後台網址，例如 `https://<name>.<帳號子網域>.workers.dev`。
- **完成條件：** 開後台網址會看到「尚未啟用 Cloudflare Access」（403）。這代表 Worker 已上線，只是還沒接上 Access。

## 7. 設定 Cloudflare Access

使用者在 Cloudflare 的 Zero Trust 後台操作。括號內是英文介面的名稱。

1. **新增登入方式：** 整合 → 識別提供者，新增 One-time PIN。沒有這一步，下一步選不到它。
2. **建立 Access 應用程式：** Access 控制（Access controls）→ 應用程式（Applications），新增「自我裝載」（Self-hosted）：
   - 公開主機名稱：按「切換至自訂輸入」，填後台網址（不含 `https://`），不加路徑。
   - Access 原則：動作選「允許」，包含「電子郵件」，只列出可以登入的 email。
   - 認證：關閉「接受所有可用的識別提供者」，只選 One-time PIN。
3. **取得兩個值：**
   - 團隊網域：Zero Trust → Settings →「Team domain」區塊的「Full domain」，前面加上 `https://`。旁邊的「Edit」不要按，改了要重新設定登入。
   - AUD：Access 控制（Access controls）→ 應用程式（Applications）→ 點後台應用程式 →「Additional settings」分頁 →「Application Audience (AUD) Tag」按「Copy」。同一區塊的「Revoke existing tokens」會讓所有人登出，不要按。

- **記下：** 團隊網域（`https://<團隊名稱>.cloudflareaccess.com`）、AUD。
- **完成條件：** 開後台網址會先看到 Cloudflare 的 email 驗證畫面。

## 8. 設定登入變數並重新部署

在 Netlify 設定下面四個變數，都用一般變數（不勾 secret），然後重新部署。這些值在建置時寫入，沒重新部署不會生效。

| 變數                    | 值                                                     |
| :---------------------- | :----------------------------------------------------- |
| `CF_ACCESS_TEAM_DOMAIN` | 第 7 步的團隊網域                                      |
| `CF_ACCESS_AUD`         | 第 7 步的 AUD                                          |
| `ADMIN_URL`             | 第 6 步的後台網址，結尾不加 `/`                        |
| `ADMIN_EMAIL`           | 第一位管理員的 email，必須也在 Access 原則的允許名單裡 |

少任何一個，沒有人能登入後台。

- **完成條件：** `ADMIN_EMAIL` 本人開後台網址、收驗證碼登入後，自動成為管理員，後台的「帳號」裡看得到自己。

## 9. R2 CORS 加上後台網址

把第 4 步的 CORS 改成同時允許本機與後台網址（結尾不加 `/`）：

```json
"AllowedOrigins": ["http://localhost:3000", "https://<後台網址>"]
```

CORS 只接受完全相同的網址，所以 Netlify 的預覽部署網址無法上傳檔案；上傳一律從後台網址操作。

- **完成條件：** 從線上後台上傳一個檔案成功。

## 10. 驗收

使用者在線上後台操作，AI 核對結果：

- [ ] 新增一則活動並發布，1 秒內出現在 Netlify 網址的前台
- [ ] 活動加上附件並發布，未登入的瀏覽器能下載；下架後無法下載
- [ ] 預覽草稿正常，按「結束預覽」能離開
- [ ] 按後台的登出後，重新開後台網址要再收一次驗證碼
- [ ] 直接開 Netlify 網址的 `/admin` 進不了後台

## 11. 自訂網域與開放收錄（選用）

**自訂網域的做法尚未實測。**

- **前台網域：** 在 Netlify 站台加上網域。
- **後台網域：** 網域的 DNS 要在 Cloudflare。在 Worker 加上自訂網域，例如 `admin.<網域>`，並停用 `workers.dev` 網址。後台網址改了以後，下面三處都要換成新網址：Access 應用程式的公開主機名稱、Netlify 的 `ADMIN_URL`（改完重新部署）、R2 的 CORS。
- **開放搜尋引擎收錄：** 在 Netlify 設定 `SITE_URL`（例如 `https://www.<網域>`），重新部署。沒設時不開放收錄。
- **完成條件：** 新網址的前台與後台都能使用，正式網址的 `robots.txt` 允許收錄。

## 日常維護

- **新增後台人員：** Access 的允許名單和後台的「帳號」都要加。
- **停用後台人員：** 先在後台取消「啟用」（立即失效），再從 Access 允許名單移除。
- 請後台人員為信箱開啟兩步驟驗證，email 驗證碼的安全性取決於信箱本身。

## 尚未完成

- 備份與還原尚未完成，目前沒有自動備份。
