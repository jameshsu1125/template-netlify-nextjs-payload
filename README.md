# template-netlify-nextjs-payload

公開網站＋內容後台的模板：Next.js（App Router）＋Payload，資料庫用 PostgreSQL，部署到 Netlify。

> 目前是最小骨架：前台首頁、後台和本機資料庫。活動、介紹頁與角色權限已完成；預覽與版本回復也可使用；公開頁面（首頁、活動列表、活動詳情、介紹頁、404）、SEO 和頁面快取已完成；後台登入（Cloudflare Access）與檔案上傳（R2）已在 Netlify 測試站實測過，自訂網域尚未測過；定期備份與還原演練已用真正的 Backblaze B2 實測。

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

第一次開本機後台會要求建立管理員帳號。部署後的網站沒有密碼登入，要設定 Cloudflare Access，見 [SETUP.md](SETUP.md)。

## 角色

- **管理員**：管理帳號與所有內容，並可在「網站設定」開關定期備份。第一個建立的帳號就是管理員。
- **編輯者**：新增、修改、發布、下架內容與上傳檔案；不能刪除內容，也不能管理帳號。

停用帳號會立刻登出該帳號。新增或停用後台人員時，Cloudflare Access 的允許名單也要一起改，見 [SETUP.md](SETUP.md) 的「日常維護」。

## 編輯流程

1. **儲存草稿**：只有登入後台的人看得到。
2. **預覽**：先儲存草稿，再按後台的預覽按鈕。看完按頁面上方的「結束預覽」。
3. **發布**：內容和它用到的圖片、附件一起公開。
4. **更正**：修改已發布的內容並存成草稿時，線上仍是舊版，再次發布才會更新。
5. **下架**：在右上角選單按「取消發佈」。內容和只被它使用的檔案都無法再讀取。已取得的下載網址最多 5 分鐘後失效。
6. **回復舊版本**：在「版本記錄」頁點開要回復的版本，按「還原為草稿」，檢查後再發布。

## 部署與上線設定

建立 Netlify 站台、R2 檔案儲存、Cloudflare Access 後台登入、自訂網域、定期備份，以及開新專案時要改的地方，依序寫在 [SETUP.md](SETUP.md)，可以請 AI 照著一步一步帶你做。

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

規則與結構見 [AGENTS.md](AGENTS.md)，設定步驟見 [SETUP.md](SETUP.md)，主題見 [src/settings/README.md](src/settings/README.md)。
