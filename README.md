# template-netlify-nextjs-payload

公開網站＋內容後台的模板：Next.js（App Router）＋Payload，資料庫用 PostgreSQL，部署到 Netlify。

> 目前是最小骨架：前台首頁、後台和本機資料庫。活動、介紹頁與角色權限已完成；預覽與版本回復也可使用；公開頁面（首頁、活動列表、活動詳情、介紹頁、404）、SEO 和頁面快取已完成；後台登入（Cloudflare Access）與檔案上傳（R2）已在 Netlify 測試站實測過，自訂網域尚未測過；備份尚未完成。

## 開始使用

1. 切換 Node 版本（需要 nvm）：`nvm use`
2. 安裝套件：`npm install`
3. 把 `.env.example` 複製成 `.env.local`，填入下表的值
4. 啟動：`npm run dev`。會依序啟動本機資料庫、更新資料表、啟動網站並開啟瀏覽器，按 Ctrl+C 全部停止。不想自動開啟就用 `BROWSER=none npm run dev`。前台在 http://localhost:3000 ，後台在 http://localhost:3000/admin

| 環境變數                                                                 | 用途                                                                               |
| :----------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `NETLIFY_DB_URL`                                                         | PostgreSQL 連線字串。範本已填好本機資料庫；在 Netlify 上會自動提供                 |
| `PAYLOAD_SECRET`                                                         | Payload 簽署登入狀態用的密鑰，用長的隨機字串                                       |
| `SITE_URL`                                                               | 正式網址，例如 `https://www.example.com`。只在正式網站設定；沒設時不讓搜尋引擎收錄 |
| `CF_ACCESS_TEAM_DOMAIN`、`CF_ACCESS_AUD`、`ADMIN_URL`、`ADMIN_EMAIL`     | 正式網站的後台登入，本機不用填。見「後台登入（Cloudflare Access）」                |
| `R2_ACCOUNT_ID`、`R2_BUCKET`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY` | Cloudflare R2。本機可留空，檔案會存在 `.data/media`                                |

第一次開本機後台會要求建立管理員帳號。部署後的網站沒有密碼登入，要設定 [Cloudflare Access](#後台登入cloudflare-access)。

## 角色

- **管理員**：管理帳號與所有內容。第一個建立的帳號就是管理員。
- **編輯者**：新增、修改、發布、下架內容與上傳檔案；不能刪除內容，也不能管理帳號。

停用帳號會立刻登出該帳號。

## 編輯流程

1. **儲存草稿**：只有登入後台的人看得到。
2. **預覽**：先儲存草稿，再按後台的預覽按鈕。看完按頁面上方的「結束預覽」。
3. **發布**：內容和它用到的圖片、附件一起公開。
4. **更正**：修改已發布的內容並存成草稿時，線上仍是舊版，再次發布才會更新。
5. **下架**：在右上角選單按「取消發佈」。內容和只被它使用的檔案都無法再讀取。已取得的下載網址最多 5 分鐘後失效。
6. **回復舊版本**：在「版本記錄」頁點開要回復的版本，按「還原為草稿」，檢查後再發布。

## 部署到 Netlify

1. 建立 Netlify 站台，需要點數制（Credit-based）方案
2. 在站台的環境變數設定 `PAYLOAD_SECRET`，每個網站用不同的值
   - 網域確定、要讓搜尋引擎收錄時，再設定 `SITE_URL` 並重新部署
3. 依下一節設定 R2，四個 `R2_` 變數也要加到站台。`R2_BUCKET` **不要勾選**「Contains secret values」，否則可能被金鑰掃描誤判而部署失敗；其他三個都要勾選
4. 部署。第一次會自動建立資料庫，之後每次部署都先套用 migration 再建置

預覽部署使用獨立的資料庫分支，不會動到正式資料。

## 圖片與附件（Cloudflare R2）

檔案由瀏覽器直接傳到 R2，不經過 Netlify，單檔上限 50MB（`src/collections/Media.ts`）。

1. 在 Cloudflare 建立 R2 bucket，**不要開啟公開存取**（r2.dev 網址和自訂網域都不要開）
2. 在 bucket 的 Settings → CORS Policy 貼上下面的內容，網址換成實際網站（結尾不加 `/`）

   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://你的網站"],
       "AllowedMethods": ["PUT"],
       "AllowedHeaders": ["content-type", "if-none-match"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. 建立 R2 API Token：權限選 Object Read & Write，範圍只選這個 bucket
4. 把帳號 ID、bucket 名稱和兩個金鑰填到 `.env.local` 與 Netlify 的環境變數

CORS 只接受完整相同的網址，所以每次部署產生的預覽網址無法上傳檔案。

## 後台登入（Cloudflare Access）

後台人員開「後台網址」，輸入 email 收驗證碼登入。後台網址是一個 Cloudflare Worker，確認身分後把請求轉送到 Netlify。

1. **部署 Worker**：修改 `cloudflare/admin-proxy/wrangler.toml` 的 `name` 與 `ORIGIN`（Netlify 站台網址），再執行 `npx wrangler deploy --config cloudflare/admin-proxy/wrangler.toml`
2. **決定後台網址**：
   - 沒有網域：用 Worker 的 `https://<name>.<帳號>.workers.dev`
     （帳號第一次使用時，部署工具會用專案名稱自動註冊 `<帳號>` 這一段，整個帳號共用；想自訂請先到 Cloudflare 的 Workers & Pages 設定）
   - 有網域：網域的 DNS 要在 Cloudflare，在 Worker 加上自訂網域，例如 `admin.example.com`，並停用 `workers.dev` 網址
3. **新增登入方式**：Cloudflare Zero Trust → 整合 → 識別提供者，新增 One-time PIN。沒有這一步，下一步會選不到
4. **建立 Access 應用程式**：Zero Trust → Access 控制 → 應用程式，新增「自我裝載」
   - 公開主機名稱：按「切換至自訂輸入」，填後台網址（不含 `https://`），不加路徑
   - Access 原則：動作選「允許」，包含「電子郵件」，只列出可以登入的 email
   - 認證：關閉「接受所有可用的識別提供者」，只選 One-time PIN
5. **在 Netlify 設定變數**（用一般變數，不要勾機密），再重新部署：

   | 變數                    | 內容                                                       |
   | :---------------------- | :--------------------------------------------------------- |
   | `CF_ACCESS_TEAM_DOMAIN` | `https://<團隊名稱>.cloudflareaccess.com`                  |
   | `CF_ACCESS_AUD`         | Access 應用程式的 Application Audience (AUD) Tag           |
   | `ADMIN_URL`             | 後台網址，結尾不加 `/`                                     |
   | `ADMIN_EMAIL`           | 第一位管理員的 email，登入時會自動建立帳號，之後不再有作用 |

   前兩個值的位置（英文介面，2026-12-22 確認）：
   - `CF_ACCESS_TEAM_DOMAIN`：Zero Trust → Settings →「Team domain」區塊的「Full domain」，前面加上 `https://`。旁邊的「Edit」不要按，改了要重新設定登入
   - `CF_ACCESS_AUD`：Zero Trust → Access controls → Applications → 點後台應用程式 → 上方「Additional settings」分頁 → 往下捲到「Application Audience (AUD) Tag」按「Copy」。同一區塊的「Revoke existing tokens」會讓所有人登出，不要按

6. **R2 的 CORS** 加上後台網址，否則無法上傳檔案

新增人員時，Access 的允許名單和後台的「帳號」都要加。停用人員時，先在後台取消「啟用」（立即失效），再從 Access 名單移除。

email 驗證碼的安全性取決於信箱本身，請後台人員為信箱開啟兩步驟驗證。

## 開新專案時要改的

- `src/settings/site.ts`：網站名稱、描述、語言、時區、主選單、主題
- `public/img/`：網站圖示
- `package.json` 的 `name`

## 指令

| 指令                                | 作用                                                  |
| :---------------------------------- | :---------------------------------------------------- |
| `npm run dev`                       | 一次啟動資料庫、更新資料表、啟動網站                  |
| `npm run db`                        | 只啟動本機 PostgreSQL（不需要 Docker），建置時用      |
| `npm run migrate`                   | 套用資料庫 migration                                  |
| `npm run migrate:create -- <名稱>`  | 改了 collection 後產生 migration                      |
| `npm run build`、`npm start`        | 正式建置、啟動；建置會讀資料庫，要先執行 `npm run db` |
| `npm run lint`、`npm run typecheck` | 程式碼與型別檢查                                      |
| `npm run generate:types`            | 改了 collection 後更新型別                            |
| `npm run generate:importmap`        | 加了後台自訂元件後更新對照表                          |

本機資料放在 `.data/`，想清空就停止資料庫、刪掉這個資料夾，再執行 `npm run dev`。

規則與結構見 [AGENTS.md](AGENTS.md)，主題見 [src/settings/README.md](src/settings/README.md)。
