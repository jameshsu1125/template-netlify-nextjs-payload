# AGENTS.md

給 AI 代理閱讀的專案規則。回覆與註解用繁體中文（台灣用語），程式碼、指令、檔名維持原文。

## 1. 專案

公開網站＋內容後台的通用模板：Next.js（App Router）＋Payload，同一個專案。部署到 Netlify，資料庫用 Netlify Database（PostgreSQL）。

**模板要保持通用**：客戶名稱、內容、網域不要寫死。網站名稱與主題只改 `src/settings/site.ts`。

目前只有最小骨架。`events`／`pages` 資料模型、角色權限、預覽與附件公開規則已完成；公開頁面（首頁、活動列表與歷史活動、活動詳情、介紹頁、404）、SEO 與頁面快取已完成。後台登入（Cloudflare Access）與 R2 上傳已完成，並在 Netlify 測試站實測過；**自訂網域尚未測過**，測試時用 `workers.dev` 網址；測試站已連結 GitHub，push 到 `main` 就會部署到線上並消耗 Netlify 點數。備份與還原演練已在 GitHub Actions 與真正的 Backblaze B2 實測，還原後未登入也能下載附件，內容和線上相同；也實測過還原到 Netlify 的隔離資料庫分支；**還原到 Netlify 的正式資料庫並切換網站、排程自動執行都尚未測過**。不要把這些寫成已完成。

### 文件

| 文件                                                             | 何時讀                                                                                                |
| :--------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| [SETUP.md](SETUP.md)                                             | 使用者要從模板開新網站、填環境變數、部署、設定 R2、後台登入、自訂網域或備份時，先讀，再照步驟逐步帶領 |
| [README.md](README.md)                                           | 給人看的總覽：本機啟動、角色、編輯流程、指令                                                          |
| [src/settings/README.md](src/settings/README.md)                 | 改網站設定或主題時                                                                                    |
| [.claude/skills/shadcn/SKILL.md](.claude/skills/shadcn/SKILL.md) | 做 UI 前（見第 5 節）                                                                                 |

## 2. 環境

- Node 版本看 `.nvmrc`，先執行 `nvm use`。**Node 27 預覽版會讓所有頁面回 500。**
- 套件管理用 npm，`package-lock.json` 要提交。不要用 yarn、`--legacy-peer-deps` 或 `npm audit fix --force`。
- `payload` 與所有 `@payloadcms/*` 必須同一版，不加 `^`，要升就一起升。升級 `next` 前先查 `@payloadcms/next` 的 `peerDependencies`。
- 批次更新時略過的套件列在 `.ncurc.json`：TypeScript 固定在 5.9；`graphql` 維持 16（Payload 的 `peerDependencies` 不支援 17，升級會安裝失敗）；`embedded-postgres` 維持 17（`.data/` 是 PostgreSQL 17 的資料，19 讀不了）；`@types/node` 跟著 `.nvmrc` 的 Node 主版本。
- 環境變數範本是 `.env.example`（只放名稱），實際值放 `.env.local`。**不要讀出、輸出或提交 `.env*` 的值。** 只有要公開的變數才加 `NEXT_PUBLIC_`。

| 指令                                                  | 作用                                                                   |
| :---------------------------------------------------- | :--------------------------------------------------------------------- |
| `npm run dev`                                         | 一次啟動資料庫、migration 與網站（`scripts/dev.js`），`localhost:3000` |
| `npm run db`                                          | 只啟動本機 PostgreSQL，`localhost:54329`，Ctrl+C 停止                  |
| `npm run migrate`、`npm run migrate:create -- <名稱>` | 套用／產生 migration                                                   |
| `npm run build` / `npm start`                         | 正式建置／啟動                                                         |
| `npm run lint`、`npm run typecheck`                   | 檢查                                                                   |
| `npm run generate:types`                              | 改 collection 後更新 `src/payload-types.ts`                            |
| `npm run generate:importmap`                          | 加後台自訂元件後更新 `importMap.js`                                    |

### 資料庫

- `npm run dev` 固定連本機資料庫，忽略 `.env.local` 的 `NETLIFY_DB_URL`，避免自動 migration 改到遠端資料。Node 版本不對時會改用 nvm 已安裝的版本；其他指令仍要先 `nvm use`。在終端機執行時會自動開啟瀏覽器，`BROWSER=none` 可關閉。
- 連線字串一律用 `NETLIFY_DB_URL`。本機設在 `.env.local`，Netlify 會自動提供。
- 本機用 `npm run db` 啟動內嵌的 PostgreSQL 17（`scripts/db.js`，資料在 `.data/`）。**不要改用 `netlify dev` 附的資料庫**：它讓所有連線共用一個 session，實測會讓已提交的資料被別的連線 rollback 掉。
- **資料表只由 Payload migration 變更**（`push: false`）。改 collection 後：`npm run generate:types` → `npm run migrate:create -- <名稱>` → 檢查產生的 SQL → `npm run migrate` → 連同 migration 一起提交。已經套用過的 migration 不要再改。
- **不要建立 `netlify/database/migrations/`**，Netlify 會自動執行裡面的檔案，造成兩套 migration。
- 部署時 `netlify.toml` 先執行 `npm run migrate` 再 build，當下舊版網站仍在線上，所以 migration 要和舊版程式相容；刪欄位或改名分兩次部署。

### Netlify

2026-12-18 用測試站實測過：建置時連得到資料庫；預覽部署與正式部署各用獨立的資料庫分支，migration 互不影響。

- `@netlify/database` 沒有被程式引用，但**不要移除**：Netlify 靠它判斷要自動建立資料庫。
- `netlify.toml` 的 `@netlify/plugin-nextjs` 不要移除，用 CLI 建立的站台少了它會全站 404。
- `R2_BUCKET` 在 Netlify 要設成一般變數，不要勾機密：名稱若是常見字串，會被金鑰掃描誤判為外洩而部署失敗，錯誤訊息只有 `exit code: 2`。原因要看部署紀錄的 secret scan 結果。
- 站台要設定 `PAYLOAD_SECRET`。`NETLIFY_DB_URL` 自動提供，不要自己設。
- 用 `netlify deploy --remote` 部署會上傳整個資料夾，先確認不含 `.env*`。不要在 Mac 上建置後直接上傳，`sharp` 是分平台的原生套件。
- 部署後要設定下一節的四個變數才能登入後台；少設時沒有人能登入。

### 檔案上傳（R2）

設定在 `src/storage.ts`，collection 在 `src/collections/Media.ts`；建立 bucket 的步驟見 [SETUP.md](SETUP.md) 第 4、9 步。

2026-12-21 在 Netlify 測試站從後台畫面實測 6MB PDF：直傳、公開下載、下架後拒絕下載、刪除都正常。

- 用 `@payloadcms/storage-s3`。`@payloadcms/storage-r2` 只能在 Cloudflare Workers 使用，不要換。
- 四個 `R2_` 變數都有值才啟用，否則存在本機 `.data/media`。`alwaysInsertFields` 不要移除，否則不同環境會產生不同的 migration。
- `clientUploads` 讓瀏覽器直傳 R2，避開 Netlify Functions 約 4.5MB 的上限。
- **bucket 保持不公開，也不要設 `disablePayloadAccessControl`**。下載要先通過 Payload 的權限檢查，再轉到 5 分鐘有效的簽名網址。未登入者只能下載已發布內容用到的檔案（`src/access/media.ts`）。
- `requestChecksumCalculation: 'WHEN_REQUIRED'` 不要移除，否則 SDK 會把空內容的 checksum 簽進上傳網址。

### 後台登入（Cloudflare Access）

流程：後台網址 → Cloudflare Access 驗證 email → `cloudflare/admin-proxy/worker.js` 轉送到 Netlify → `src/access/cloudflare.ts` 驗證憑證，再查 `users` 的角色與啟用狀態。設定步驟見 [SETUP.md](SETUP.md) 第 6～8 步。

2026-12-21 用真正的 Cloudflare Access 與 Netlify 測試站實測：email 驗證碼登入、自動建立第一位管理員、後台編輯發布、預覽、登出都正常；偽造的憑證與直接開 Netlify 網址都進不去。2026-12-23 再用第二個 email 在線上實測：沒有帳號的人進不了後台；編輯者可新增、發布、修改、下架，不能刪除、不能改自己的角色，只讀得到自己的帳號；停用後立即失效。

- 登入方式由 `NODE_ENV` 決定：正式建置只接受 Access，沒有密碼登入；開發模式用 email 與密碼。**不要用環境變數讓正式環境開啟密碼登入。**
- `disableLocalStrategy.enableFields` 不要移除，否則正式與本機的資料表會不同。
- 每個請求都驗證簽章、簽發者、AUD 與到期時間。直接開 `*.netlify.app` 沒有憑證，進不了後台。
- 帶有 `Origin` 而且不是 `ADMIN_URL` 的請求一律不算登入，用來防止 CSRF。不要移除。
- 第一位管理員由 `ADMIN_EMAIL` 本人登入時自動建立，只在沒有任何帳號時有效。
- 要進後台，email 必須同時在 Access 允許名單和 `users` 內。在 `users` 停用會立即失效。
- `ADMIN_URL` 也用在 `next.config.ts` 的 `serverActions.allowedOrigins`（建置時寫入），改了要重新部署，否則後台表單會失敗。
- 正式建置在本機無法登入，要測登入後的功能用 `npm run dev`。

### 角色與權限

規則集中在 `src/access/`，各 collection 直接引用，不要在別處另寫判斷。

| 操作                     | 管理員                         | 編輯者       | 未登入               |
| :----------------------- | :----------------------------- | :----------- | :------------------- |
| 活動、介紹頁：讀取       | 全部                           | 全部         | 只有已發布           |
| 活動、介紹頁：新增修改   | 可                             | 可（含發布） | 不可                 |
| 媒體：讀取、下載         | 可                             | 可           | 只有已發布內容用到的 |
| 媒體：上傳、修改         | 可                             | 可           | 不可                 |
| 活動、介紹頁、媒體：刪除 | 可                             | 不可         | 不可                 |
| 帳號                     | 全部，但不能停用、降級或刪自己 | 只能看自己   | 不可                 |
| 網站設定（備份開關）     | 可                             | 不可         | 不可                 |

- 權限函式都要檢查 `active`，不能只看有沒有登入。
- 資料庫裡第一個帳號一律是啟用的管理員（`Users.ts`），之後預設是編輯者。
- 內文編輯器刻意不提供插入圖片與關聯。檔案只放在 `poster`、`attachments`、`images` 欄位，之後才能判斷哪些檔案可公開。
- 對外連結用 `src/fields/url.ts`，只收 http(s)。
- 新增最上層路徑時，要加進 `src/collections/Pages.ts` 的 `RESERVED_SLUGS`。

### 編輯流程

- 主資料表存發布中的版本，另存的草稿只在版本紀錄。公開頁讀主資料表，所以編輯草稿不影響線上內容。
- 檔案是否公開由「已發布內容有沒有用到」決定（`findPublishedFileIds`），沒有另存標記。**新增會放檔案的欄位時，要一起改 `src/access/media.ts`**，否則公開頁看不到檔案。
- 同一個檔案只要被任何已發布內容使用就是公開的。
- 前台讀內容一律用 `src/lib/content.ts` 的 `findBySlug`，或頁面用 `src/lib/page-content.ts` 的 `loadContent`。預覽時每次都重新確認登入，不要只看草稿模式的 cookie。
- 結束預覽的連結要用 `<a>`；`next/link` 會預先載入而直接關掉預覽。
- 前台的圖片與附件一律用 `getFilePath`（`/files/檔名`），不要用 `media.url`。`src/lib/files.ts` 把可公開的檔案清單放進快取，下載時不查資料庫；不在清單內的交給 Payload 檢查權限。內容或媒體異動時立即更新，更新失敗時最多一小時後重查。
- 從瀏覽器直傳的檔案在 R2 的路徑是 `prefix/_objectKey/檔名`，用腳本上傳的沒有 `_objectKey`。自己組路徑時兩個都要加，**測試上傳要從後台畫面操作**，否則測不到這種差異。

### 快取與 SEO

2026-12-21 用正式建置在本機實測：發布、下架、改網址、改圖片說明後，下一次瀏覽就是新內容；資料庫關閉時，已快取的頁面和公開檔案照常可讀。同日在 Netlify 測試站確認：頁面會由 CDN 快取回應，沒設 `SITE_URL` 時不開放收錄。登入後台後再測：發布、修改、下架都在 1 秒內反映到公開網站。

- 公開頁都是產生一次後快取（ISR）。**不要在公開頁使用 `searchParams`、`cookies()`、`headers()` 或 `connection()`**，否則會變成每次瀏覽都查資料庫；分頁因此用 `/events/page/2`。`loadContent` 只在預覽時讀 `headers()`，沒有影響。
- `[slug]` 頁的 `generateStaticParams` 回傳空陣列是刻意的，移除後就不會快取。
- 內容變更由 `src/lib/revalidate.ts` 一次更新整站。**新增會顯示在前台的 collection 時，要加上 `hooks: revalidateHooks`。**
- 首頁與活動列表每小時重新產生，用來把結束的活動移到歷史，所以最多會晚一小時；詳情頁與 sitemap 每天一次。
- 直接改資料庫或用指令匯入不會更新快取，要重新部署，或在後台存檔任一筆內容。
- `npm run build` 會讀資料庫，要先執行 `npm run db`，資料表也要是最新的。
- 每頁用 `src/lib/seo.ts` 的 `buildMetadata` 產生標題、描述、固定網址與分享預覽；描述取自內文開頭。
- 預設不讓搜尋引擎收錄；要有 `SITE_URL` 而且是 Netlify 正式部署才開放（`next.config.ts`）。值在建置時寫入，改了要重新部署。

### 備份與還原

腳本在 `scripts/backup/`，由 `.github/workflows/backup.yml`（每月 2 日與 16 日）與 `restore.yml`（手動還原）、`restore-drill.yml`（手動演練，在 runner 上還原並檢查網站）執行；設定步驟見 [SETUP.md](SETUP.md) 第 12 步。

- Netlify 線上是 PostgreSQL 18，本機與 CI 是 17。`pg_dump` 不能比伺服器舊，版本寫在 `install-tools.sh`；Netlify 升級時要一起升。
- 備份用唯讀帳號，它讀不到序號（sequence）的目前值，所以匯出時略過 `*_seq`，還原後由 `reset-sequences.sql` 依最大的 id 重設。兩邊要一起改。
- 後台「網站設定」的開關存在 `site_settings.backup_enabled`，`backup.sh` 只在排程執行時查它。沒存過、讀不到都照常備份，不要改成預設略過，否則設定出錯時會一直沒有備份。
- 不要用 migration 或程式自動建立 `site_settings` 的資料列：還原只接受空的資料表，有預設列的新網站會無法還原。
- 先匯出資料庫再複製檔案，順序不要對調，否則備份裡的內容可能缺檔。
- 複製檔案用 `rclone copy`，**不要改成 `sync`**，否則網站上誤刪的檔案也會從備份消失。
- repo 是公開的：執行紀錄不能出現檔名、連線字串或資料內容，也不要把備份存成 artifact。演練用的 PostgreSQL 容器日誌會印進紀錄，所以設了 `log_min_messages=panic`，不要移除。rclone 一律透過 `run_rclone` 執行，它只印錯誤代碼。
- 還原只接受空的目標，不要加上強制覆蓋的選項。演練結束會清空 `RESTORE_R2_BUCKET`，只在還原成功後執行，因為那代表 bucket 原本是空的；不要拿掉這個條件。

## 3. 結構

```text
src/
├── app/
│   ├── (frontend)/      # 前台，自己的 root layout，載入 global.css
│   └── (payload)/       # 後台 /admin 與 /api，Payload 產生，不要手改
├── access/              # 權限函式
├── fields/              # 共用欄位（slug、url、preview）
├── collections/         # Payload collections
├── globals/             # 後台「網站設定」，目前只有定期備份開關
├── migrations/          # Payload 產生的 migration
├── components/
│   ├── admin/           # 後台登入說明、登出按鈕（不能用 Tailwind）
│   ├── ui/              # shadcn 元件
│   ├── layout/          # 前台頁首、頁尾、Container
│   └── content/         # 前台內文、圖片、附件、預覽提示
├── hooks/  lib/
├── settings/            # site.ts、deploy.ts（正式網址、是否收錄）、global.css、主題（見該資料夾 README）
├── storage.ts           # R2 上傳
├── payload.config.ts
└── payload-types.ts     # 自動產生，不要手改
```

- **不要建立 `src/app/layout.tsx`**，也不要在 `(payload)` 載入 `global.css`，否則前台樣式會套進後台。
- **不要建立 `src/pages/`**，Next.js 會把它當成 Pages Router。
- 前台列表的查詢集中在 `src/lib/listings.ts`。近期與歷史用現在時間區分：有結束時間看結束時間，沒填的過了開始當天（`SITE.timeZone`）才算歷史。
- 404 畫面是 `(frontend)/not-found.tsx`；`(frontend)/[...rest]` 負責接住沒對到的網址，不要刪除，否則會顯示 Next.js 預設的 404。
- 前台頁面預設是 Server Component，讀資料用 Payload Local API，不要另外寫 fetch 包裝層。
- Local API 預設略過權限檢查。公開頁讀取有草稿或權限的資料時，要帶 `overrideAccess: false`。
- GraphQL 已停用（`payload.config.ts`）。

## 4. 寫法

- 命名：變數與函式 camelCase、元件 PascalCase、常數 SCREAMING_SNAKE_CASE、interface 以 `I` 開頭、type 以 `T` 開頭、enum 以 `Type` 結尾。Payload 的 collection 設定用 PascalCase（`Users`）。
- 匯入用 `@/`（＝`src/`）；同資料夾用 `./`。例外：`payload.config.ts`、`storage.ts`、`access/`、`fields/`、`globals/` 與 `collections/` 用相對路徑。
- `console.log` 和 `setTimeout` 會被 ESLint 擋下（`eslint.config.js`），只允許 `console.warn`、`console.error`。
- 格式交給 Prettier：`npx prettier --write <檔案>`。

## 5. UI

- 做 UI 前先讀 `.claude/skills/shadcn/SKILL.md`。優先用 `src/components/ui/` 的元件，缺的用 `npx shadcn@latest add <名稱>` 新增。
- 只用語意色（`bg-primary`、`text-muted-foreground`…），不寫死色碼。輸入類圓角用 `rounded-field`，標籤類用 `rounded-selector`。
- 前台頁面外層已有 `<main>`、頁首、頁尾（`(frontend)/layout.tsx`），頁面只放內容，用 `Container` 控制寬度，閱讀型頁面加 `narrow`。
- 後台內文用 `RichText` 顯示，排版在 `global.css` 的 `.prose`，顏色跟著主題。頁面標題是 h1，內文編輯器只開放 h2～h4。
- 日期時間用 `src/lib/format.ts`，不要直接 `toLocaleString`：伺服器時區是 UTC，會差 8 小時。
- 用到 hooks、context 或事件的 `ui/` 檔要有 `'use client'`，目前都已補上；`button`、`badge`、`breadcrumb`、`button-group`、`item` 可在伺服器端使用，刻意不加。
- `global.css` 先載入 `tailwind.config.css` 再載入 `themes.css`，順序不可調換。
- **不要用 shadcn CLI 覆蓋下列改過的檔案**，要手動合併。

- 專案改過的 shadcn 檔：`ui/alert.tsx`（`info`/`success`/`warning` variant）、`ui/badge.tsx`（`success`、`destructive-soft` variant；`size='sm'`，高 16px）、`ui/sidebar.tsx`（移除 `Ctrl/⌘ + B` 快捷鍵；`SidebarMenuSkeleton` 寬度改固定值，避開 `react-hooks/purity`；桌面門檻改為 1024px，`md:` 全改 `lg:`）、`hooks/use-mobile.ts`（補上伺服器端預設值；改用 `useSyncExternalStore`，避開 `react-hooks/set-state-in-effect`；可傳門檻）；主題 token：`ui/button.tsx`、`ui/input.tsx`、`ui/select.tsx`（trigger）、`ui/toggle.tsx`、`ui/toggle-group.tsx` 改 `rounded-field`，`ui/badge.tsx` 改 `rounded-selector`，`ui/checkbox.tsx` 改 `rounded-[min(var(--selector-radius),4px)]`，`ui/toggle.tsx` 按下狀態改 `bg-tertiary`，`ui/tooltip.tsx` 改 `bg-neutral`（各檔第一行有註解）；新元件 token：`ui/textarea.tsx`、`ui/native-select.tsx`、`ui/input-group.tsx`（外框）、`ui/input-otp.tsx` 改 `rounded-field`，`ui/switch.tsx` 改 `rounded-selector`；`ui/carousel.tsx` 初次同步改用 `requestAnimationFrame`（避開 `react-hooks/set-state-in-effect`，並補上 `reInit` 的解除）。其餘 `ui/` 檔（含 accordion、calendar、chart、command、drawer、menubar、navigation-menu、resizable 等 25 個新元件）為 CLI 原樣。

## 6. 需要先問使用者

commit、push、部署、建立雲端資源、修改登入與權限邏輯。

## 7. 完成前

`npm run lint`、`npm run typecheck`、`npm run build` 全部通過；改到畫面就實際開瀏覽器確認；同步更新本檔、`README.md` 與 `SETUP.md`（設定步驟或環境變數有變時）。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
