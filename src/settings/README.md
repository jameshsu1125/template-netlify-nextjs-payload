# settings：網站設定與主題

專案規則見根目錄的 [AGENTS.md](../../AGENTS.md)。

| 檔案                        | 用途                                                                                               |
| :-------------------------- | :------------------------------------------------------------------------------------------------- |
| `site.ts`                   | 網站名稱、描述、語言、時區、主選單、主題。開新專案先改這裡                                         |
| `deploy.ts`                 | 正式網址與是否開放收錄，由環境變數 `SITE_URL` 決定，不用手改                                       |
| `global.css`                | 前台全域樣式與內文排版（`.prose`）。先載入 `tailwind.config.css` 再載入 `themes.css`，順序不可調換 |
| `themes.css`、`themes.json` | daisyUI 5.8.3 的 35 套主題，自動產生，不要手改                                                     |
| `themeMap.js`（`.d.ts`）    | daisyUI 參數轉成 shadcn 變數的規則                                                                 |

## 主題

全站固定用一套主題：改 `site.ts` 的 `theme`，可填 `shadcn`、`shadcn-dark` 或 `themes.json` 內的名稱。伺服器會把它寫進 `<html data-theme>`，深色主題再加 `class="dark"`。Payload 後台不受影響。

改了 `themeMap.js` 後，用 `scripts/daisy-themes.js` 重新產生主題，用法寫在該檔開頭。

daisyUI 變數對應到 shadcn 變數的規則：

| shadcn 變數                                     | daisyUI 來源                                                           |
| :---------------------------------------------- | :--------------------------------------------------------------------- |
| `background`、`card`、`popover`                 | `base-100`                                                             |
| `foreground`（含各 `*-foreground`）             | `base-content`                                                         |
| `primary` / `secondary`                         | `primary` / `secondary`（含 `-content`）                               |
| `muted`、`sidebar`                              | `base-200`                                                             |
| `muted-foreground`                              | `base-content` 65% 混入 `base-100`                                     |
| `accent`（hover / 選取底色）、`sidebar-accent`  | `base-content` 10% 混入底色（不用 daisy 的 accent，避免 hover 太搶眼） |
| `destructive`、`success`、`warning`、`info`     | `error`、`success`、`warning`、`info`                                  |
| `border` / `input`                              | `base-content` 15% / 22% 混入 `base-100`                               |
| `ring`、`sidebar-primary`                       | `primary`                                                              |
| `tertiary`（Toggle 按下狀態）                   | `accent`（含 `-content`）                                              |
| `neutral`（Tooltip）                            | `neutral`（含 `-content`）                                             |
| `radius`（Card、Dialog、Alert、選單）           | `radius-box`                                                           |
| `field-radius`（Button、Input、Select、Toggle） | `radius-field`                                                         |
| `selector-radius`（Badge；Checkbox 最多 4px）   | `radius-selector`                                                      |
| `border-width`（所有 `border` / `border-b`…）   | `--border`                                                             |
| `chart-1`～`chart-5`（圖表）                    | `primary`、`secondary`、`accent`、`info`、`warning`                    |

daisyUI 的 `base-300`、`--depth`、`--noise`、`--size-*` 沒有對應，未使用（`base-300` 仍保留在參數裡，方便日後使用）。

`tertiary`、`neutral`、`field-radius`、`selector-radius`、`border-width`、`chart-1`～`chart-5` 是專案加的變數，shadcn 預設值在 `tailwind.config.css`（維持 shadcn 原本的外觀），並在 `@theme inline` 對應成 `bg-tertiary`、`bg-neutral`、`rounded-field`、`rounded-selector`，以及 Tailwind 的 `--default-border-width`。
