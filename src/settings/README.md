# settings：全域狀態、型別與設定值

這個資料夾放整個前端共用的「基礎設定」：全域狀態怎麼存、有哪些型別與列舉、API 路徑叫什麼名字。

## 檔案一覽

| 檔案            | 用途                                                                                                                          |
| :-------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| `constant.ts`   | 全域狀態的初始值、`Context`、`Reducer`                                                                                        |
| `type.ts`       | 列舉（`ActionType`、`AlertType`、`UserType`…）與全域狀態的型別                                                                |
| `type-unity.ts` | 共用的 TypeScript 工具型別（`Debug`、`Equal`、`ReadyOnly`…）                                                                  |
| `config.ts`     | API 路徑名稱 `REST_PATH`、圖片擷取設定 `CAPTURE_PROPERTY`                                                                     |
| `fetcher.ts`    | `post` / `get` 包裝層。每次請求前用 Auth0 的 `getAccessTokenSilently()` 更新 `Authorization` header，hooks 一律透過它呼叫 API |
| `config.less`   | Less 斷點變數 `@SM`（768px）、`@MD`（1024px）、`@LG`（1280px），給 `.less` 檔 `@import`                                       |
| `global.css`    | 全域樣式，並載入 `tailwind.config.css`（Tailwind 與 shadcn 色彩變數）                                                         |
| `theme.ts`      | 主題切換與主題管理資料（`applyTheme`、`resolveTheme`、`setStoredTheme`、`setThemeOverrides`），見下方「主題」                 |
| `themes.css`    | daisyUI 35 套主題轉成的 shadcn 變數（自動產生）                                                                               |
| `themes.json`   | 主題名稱與淺色／深色清單                                                                                                      |

## 全域狀態

全域狀態用 React 的 `useReducer` 搭配 `Context` 實作，在 `src/pages/app.tsx` 建立並提供給整個後台。

### 狀態分區

`IState` 由六個區塊組成，每個區塊對應一個 `ActionType`：

| `ActionType`                          | 狀態名稱              | 欄位                                                                                | 預設值                                                       | 負責顯示的元件                                                  |
| :------------------------------------ | :-------------------- | :---------------------------------------------------------------------------------- | :----------------------------------------------------------- | :-------------------------------------------------------------- |
| `LoadingProcess` (`'loadingProcess'`) | `LoadingProcessState` | `enabled`、`type`、`body`                                                           | `false`、`Spokes`、`'loading'`                               | [loadingProcess](../components/loadingProcess/README.md)        |
| `Status` (`'status'`)                 | `StatusState`         | `enabled`                                                                           | `false`                                                      | 目前沒有元件使用                                                |
| `Alert` (`'alert'`)                   | `AlertState`          | `enabled`、`type`、`body`、`time`                                                   | `false`、`Normal`、`'message'`、`5000`                       | [alert](../components/alert/README.md)                          |
| `Modal` (`'modal'`)                   | `ModalState`          | `enabled`、`title`、`body`、`label`、`storage`、`onClose`                           | `false`、`'title'`、`'message'`、`'close'`、`{}`、空函式     | [modal](../components/modal/README.md)                          |
| `User` (`'user'`)                     | `UserState`           | `type`、`name`、`email`、`picture`、`token`（Auth0 access token，只當已驗證的旗標） | `Guest`、`'guest'`、`'demo@host.com'`、Gravatar 預設圖、`''` | [drawer](../components/drawer/README.md)（`userBar`、`navBar`） |
| `Album` (`'album'`)                   | `AlbumState`          | `folder`、`copiedText`                                                              | `'*'`、`''`                                                  | [album](../components/album/README.md)                          |

### 如何更新狀態

呼叫 `Context` 提供的 dispatch 函式，傳入 `type`（要改哪一區）與 `state`（要改哪些欄位）：

```tsx
import { Context } from '@/settings/constant';
import { ActionType, AlertType } from '@/settings/type';
import { useContext } from 'react';

const Demo = () => {
  const [context, setContext] = useContext(Context);

  // 讀取：context[ActionType.Alert].enabled
  // 寫入：
  const notify = () =>
    setContext({
      type: ActionType.Alert,
      state: { enabled: true, type: AlertType.Success, body: '儲存成功' },
    });

  return <button onClick={notify}>通知</button>;
};
```

重點：

- `state` 只需要傳入「要改的欄位」，`Reducer` 會與該區塊原有的值合併，其他欄位不受影響。
- 區塊之間互相獨立，更新 `Alert` 不會動到 `Modal`。
- `Context` 的預設值是 `[InitialState, () => {}]`，也就是沒有 Provider 時 dispatch 不會做任何事；元件必須放在 `app.tsx` 提供的 Provider 之內。
- 前台（`UserApp`）只掛載 `LoadingProcess`，沒有 `Alert` 與 `Modal`；要在前台使用它們，需要自行在 `app.tsx` 的 `UserApp` 加上。

## 列舉與型別

### 列舉（`type.ts`）

| 列舉                 | 值                                                                                          | 說明                                      |
| :------------------- | :------------------------------------------------------------------------------------------ | :---------------------------------------- |
| `ActionType`         | `LoadingProcess`、`Status`、`Alert`、`Modal`、`User`、`Album`                               | 全域狀態的分區名稱                        |
| `LoadingProcessType` | `Ball`(`'balls'`)、`Bars`、`Bubbles`、`Cubes`、`Cylon`、`Spin`、`SpinningBubbles`、`Spokes` | Loading 動畫樣式，值同時是 CSS class 名稱 |
| `AlertType`          | `Normal`(`'default'`)、`Info`、`Success`、`Warning`、`Error`(`'destructive'`)               | 提示類型，值是 shadcn `Alert` 的 variant  |
| `UserType`           | `Admin`(`'admin'`)、`InHouse`(`'inHouse'`)、`User`(`'user'`)、`Guest`(`'guest'`)            | 使用者權限                                |
| `TransitionType`     | `Unset`、`FadeIn`、`FadeOut`、`DidFadeIn`、`DidFadeOut`、`Loop`、`Stop`                     | 轉場動畫狀態，目前沒有元件使用            |

### 常用型別

| 型別              | 說明                                                                                                                                |
| :---------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `IState`          | 整個全域狀態                                                                                                                        |
| `IAction`         | dispatch 的參數，依 `type` 分流的 union：`{ type: K; state: Partial<TActionStateMap[K]> }`，選了 `type`，`state` 只接受該區塊的欄位 |
| `TActionStateMap` | 每個 `ActionType` 對應的 state 型別；新增 `ActionType` 時在 `IState` 補一筆                                                         |
| `TContext`        | `Context` 的值：`[IState, Dispatch<IAction>]`                                                                                       |
| `IReactProps`     | 只有 `children` 的 props，元件需要接收子元素時使用                                                                                  |
| `IEnabled`        | `{ enabled: boolean }`                                                                                                              |

### 工具型別（`type-unity.ts`）

| 型別                          | 用途                                                        |
| :---------------------------- | :---------------------------------------------------------- |
| `Debug<T>`                    | 把交集型別展開成一般物件，方便在編輯器看提示                |
| `Equal<X, Y>`                 | 判斷兩個型別是否完全相同                                    |
| `ReadyOnly<T>`                | 所有屬性變成唯讀（名稱拼成 `ReadyOnly`，用法同 `Readonly`） |
| `Merge<T>`                    | 遞迴展開巢狀物件                                            |
| `Union<U>`                    | 把聯集轉成交集                                              |
| `ExpectValidArgs<FUNC, ARGS>` | 檢查參數是否符合函式簽名                                    |

每個型別在檔案內都有範例註解。

## 設定值（`config.ts`）

### `REST_PATH`

後端 API 的路徑名稱，hooks 透過它發送請求。新增 API 時要在這裡登記。

| 鍵           | 路徑         | 方法 | 用途                                           |
| :----------- | :----------- | :--- | :--------------------------------------------- |
| `login`      | `login`      | POST | 登入驗證                                       |
| `connect`    | `connect`    | GET  | 檢查資料庫連線                                 |
| `select`     | `select`     | POST | 取得整個 collection                            |
| `insert`     | `insert`     | POST | 新增一筆                                       |
| `insertMany` | `insertMany` | POST | 新增多筆                                       |
| `delete`     | `delete`     | POST | 刪除一筆                                       |
| `update`     | `update`     | POST | 更新一筆                                       |
| `themes`     | `themes`     | GET  | 讀取主題管理頁存的主題（**公開**，不需要登入） |
| `upload`     | `upload`     | POST | 上傳圖片                                       |
| `search`     | `search`     | POST | 列出資料夾內的圖片                             |
| `remove`     | `remove`     | POST | 刪除單一圖片或資料夾                           |
| `removeMany` | `removeMany` | POST | 刪除多張圖片                                   |

### `CAPTURE_PROPERTY`

圖片擷取（`lesca-react-capture-button`）的設定：`maxWidth: 500`（最大寬度，單位 px）、`compress: 0.3`（壓縮品質）。調整後，相簿上傳與編輯器插圖都會跟著改變。

## 樣式

- `global.css` 會載入 `tailwind.config.css`，裡面是 Tailwind 4 與 shadcn 的淺色（`:root`）／深色（`.dark`）色彩變數。
- 主題切換見下方「主題」。
- `config.less` 提供斷點變數 `@SM`、`@MD`、`@LG`，在 `.less` 檔以 `@import url('.../config.less')` 引用，`src/pages/user/index.less` 是範例。
- vite 設定了 Less 全域變數 `mainColor`。

### 主題（daisyUI 主題移植）

後台導覽列右上的「調色盤」選單可切換 37 套主題：shadcn 預設的 `shadcn`（淺色）、`shadcn-dark`，加上 daisyUI 5.8.3 的全部 35 套（`cupcake`、`dracula`、`cyberpunk`…）。

- 運作方式：主題 = `<html data-theme="名稱">`，每套主題是一組 shadcn CSS 變數；深色主題另加 `class="dark"`，讓 `dark:` 變體與 `prose-invert` 生效。元件不用改，只要用語意色（`bg-primary`、`text-muted-foreground`…）就會跟著換。
- `data-theme` 也可以加在任何元素上，只換那一塊的配色（選單裡的色票就是這樣做的）。
- `themes.css`：35 套 daisyUI 主題轉成的變數，**自動產生，不要手改**。必須在 `tailwind.config.css` 之後載入（`global.css` 的順序），否則會被 `.dark` 蓋掉。
- `themes.json`：35 套主題的 daisyUI 原始參數（`scheme`、20 個顏色、三種圓角、邊框粗細），`theme.ts`、主題管理頁與 `vite.config.ts` 都會讀。
- `themeMap.js`（型別在 `themeMap.d.ts`）：daisyUI 參數 → shadcn 變數的對應規則，**唯一來源**。前端與 `scripts/daisy-themes.js` 共用，所以寫成純 JS。
- `theme.ts`：`BUILTIN_THEMES` / `DEFAULT_THEMES` / `DAISY_THEMES` 清單、`useThemeList()`（含覆寫與自訂主題）；`applyTheme(name)` 設定 `data-theme` 與 `dark` class。
- 該用哪套主題（`resolveTheme()`）：
  - **前台**：一律 `VITE_DEFAULT_THEME`（`getDefaultTheme()`，沒設或拼錯時 `shadcn-dark`）。
  - **後台**：使用者在導覽列自選的（`getPersonalTheme()`，存在 `lesca-local-storage` 的 `theme` 鍵 `{ name }`）> `VITE_DEFAULT_THEME`。選單的「跟隨預設」= `setStoredTheme('')`，會刪掉 `theme` 鍵。舊版的 `{ checked }` 格式視同沒選過。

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

#### 主題管理（後台 `/admin/theme`）

admin 可以在主題管理頁修改任何主題的參數，或新增自訂主題（說明見 [src/pages/README.md](../pages/README.md#theme)）。資料流程：

1. 修改的結果存在 MongoDB 的 `theme` collection（**只有一筆**）：`data` 是 JSON 字串 `{ 主題名稱: 參數 }`（名稱是內建主題就是覆寫，否則是自訂主題，只存有改過的）。預設主題不存在這裡，一律由 `VITE_DEFAULT_THEME` 決定。
2. 寫入走一般的 `insert` / `update`，限 `admin`（後端 `requiresAdmin`）；讀取走公開的 `GET /api/themes`，前台訪客也讀得到。
3. `app.tsx` 啟動時呼叫 `useThemes` 讀回並 `setThemeOverrides()`：用 `themeMap.js` 轉成變數，寫進 `<head>` 最後的 `<style id='theme-overrides'>`（選擇器重複兩次提高權重，一定蓋過 `themes.css`）；快取到 `lesca-local-storage` 的 `themeOverrides` 鍵；最後依 `resolveTheme()` 重新套用主題。`useThemeOverrides()` / `useThemeList()` 讓元件在資料更新時重新渲染。
4. `index.tsx` 在掛載 React 前先呼叫 `initThemeOverrides()` 套用快取，避免等 API 時閃一下。快取與 DB 不同時，以 DB 為準。
5. `parseThemeOverrides()` 會略過格式不對、名稱不合法（只允許小寫英數與 `-`）或值不是合法 CSS（`CSS.supports`）的項目。

更新 daisyUI 主題（版本號會寫進 `themes.css` 檔頭）：

```bash
mkdir -p /tmp/daisy && cd /tmp/daisy && npm pack daisyui@latest && tar xzf daisyui-*.tgz
```

```bash
node scripts/daisy-themes.js /tmp/daisy/package/theme src/settings <版本> && npx prettier --write src/settings/themes.css
```

要加自訂主題：用後台的主題管理頁（存在資料庫）。要寫死在程式碼裡，則在 `tailwind.config.css` 加 `[data-theme='x']` 區塊（不要寫進產生檔），再加到 `theme.ts` 的 `DEFAULT_THEMES`。

改對應規則只改 `themeMap.js`，然後重跑上面的指令重新產生 `themes.css`。

主題增減後，記得同步 `src/pages/.env.defaults` 裡 `VITE_DEFAULT_THEME` 上方的主題名稱清單。
