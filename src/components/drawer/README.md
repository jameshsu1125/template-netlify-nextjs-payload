# drawer：後台版面

後台所有頁面的外框：左邊是側邊欄（桌面版固定顯示，手機版收合成抽屜），右邊是內容區。包含標題列、功能選單、使用者列。

## 基本用法

在 `src/pages/router.tsx` 中，登入成功後，所有頁面都包在 `Drawer` 裡：

```tsx
import Drawer from '@/components/drawer';

<Drawer>
  <Routes>
    <Route path='/album' element={<Album />} />
  </Routes>
</Drawer>;
```

## Props

| 名稱       | 型別        | 說明                 |
| :--------- | :---------- | :------------------- |
| `children` | `ReactNode` | 要顯示在內容區的頁面 |

## 版面結構

```text
┌──────────────┬───────────────────────────────┐
│ NavBar       │ （手機）NavBarMobile            │
│  標題／主題    ├───────────────────────────────┤
├──────────────┤                               │
│ MainBar      │      children（頁面內容）        │
│  工具         │                               │
│  資料         │                               │
│  管理(admin)  │                               │
├──────────────┤                               │
│ UserBar      │                               │
│  頭像/權限   │                               │
└──────────────┴───────────────────────────────┘
```

- 以 shadcn 的 `Sidebar` 實作（`SidebarProvider` + `Sidebar` + `SidebarInset`），側邊欄寬 16rem，由上而下是 `NavBar`（`SidebarHeader`）、`MainBar`（`SidebarContent`，可捲動）、`UserBar`（`SidebarFooter`）。
- 桌面（`lg` 以上，≥1024px，與舊 daisyUI drawer 相同）：側邊欄固定展開。
- 窄螢幕（<1024px，`useIsMobile(1024)`）：側邊欄改成 `Sheet`，內容區頂端顯示 `NavBarMobile`，按左上角按鈕才會滑出。
- 切換路由後，如果手機版側邊欄是打開的，會自動收合（`setOpenMobile(false)`）。

## 子元件

### NavBar（`navBar.tsx`）

側邊欄最上方：

| 區塊         | 說明                                                                                                                                                                                                                                            |
| :----------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 左：標題     | 比照 shadcn `dashboard-01`：`SidebarMenuButton` + `LayoutDashboardIcon` + `text-base font-semibold` 的 `VITE_TITLE`，點擊回到首頁                                                                                                               |
| 右：主題切換 | 調色盤按鈕開 `DropdownMenu`，第一項「跟隨預設」（右側顯示 `VITE_DEFAULT_THEME`，沒設定時 `shadcn-dark`），其下分 shadcn／自訂／daisyUI 淺色／daisyUI 深色，每項有色票；自選的存進 `lesca-local-storage` 的 `theme` 鍵，選「跟隨預設」時刪除該鍵 |

`NavBarMobile` 是手機版的精簡列：開啟側邊欄的按鈕（`useSidebar().toggleSidebar`）加上標題。

### MainBar（`mainBar.tsx`）

側邊欄的主要選單（`SidebarGroup` + `SidebarGroupLabel` + `SidebarMenuButton`），目前所在頁面以 `isActive` 標示：

| 區塊 | 內容                                                                                                                                            |
| :--- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| 工具 | 固定的兩個連結：`Album`（`/album`）、`Editor`（`/editor`）                                                                                      |
| 資料 | 依 `SETTING.mongodb` 自動產生，**略過第一項**（使用者資料表）與 `theme`（`MANAGED_COLLECTIONS`），每項連結到 `/<collection 名稱>`；沒有則不顯示 |
| 管理 | 僅 `admin` 看得到：「使用者列表」（`/user`）、「主題管理」（`/theme`）                                                                          |

> 新增 collection 後它會自動出現在「資料」，但你需要自己建立對應路由的頁面，否則點進去是 404。

### UserBar（`userBar.tsx`）

側邊欄底部，版型比照 shadcn `dashboard-01` 範例的 `NavUser`：`SidebarMenuButton`（`size='lg'`）內有 `Avatar` 頭像、名稱、權限 `Badge`（`admin` 為 `default`，其餘為 `secondary`）、email，右側是 ⋮ 圖示。點擊後開 `DropdownMenu`（桌面往右、手機往下），標頭再顯示一次使用者資訊，下方是「登出」（呼叫 Auth0 的 `logout()`）。

| 權限      | 顯示名稱 |
| :-------- | :------- |
| `admin`   | 管理員   |
| `inHouse` | 內部人員 |
| `user`    | 使用者   |
| `guest`   | 訪客     |

## 資料來源

使用者資訊來自全域狀態 `context[ActionType.User]`（登入成功後由 `router.tsx` 寫入）；collection 清單來自 `setting/index.ts`。

## 注意事項

- `SidebarProvider` 會寫入 `sidebar_state` cookie。shadcn 原本的 `Ctrl/⌘ + B` 快捷鍵已在 `ui/sidebar.tsx` 移除，因為它會和編輯器的粗體快捷鍵衝突，且桌面版收合後沒有按鈕可以打開。
- 必須在 `BrowserRouter` 與 `Context.Provider` 內使用，並且需要 Auth0 Provider（`UserBar` 呼叫 `useAuth0`）。
- 主題共 37 套（shadcn 2 套 + daisyUI 35 套），切換邏輯在 `src/settings/theme.ts`，說明見 [src/settings/README.md](../../settings/README.md#主題daisyui-主題移植)。
