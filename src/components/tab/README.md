# tab：分頁標籤

以 shadcn 的 `Tabs`（Radix）實作的分頁，沿用舊版 API。由 `Tab` 容器與 `Tab.Panel` 面板組成。

## 基本用法

```tsx
import Tab from '@/components/tab';

const Demo = () => (
  <Tab>
    <Tab.Panel id='Manage' label='管理' defaultChecked>
      <div>管理內容</div>
    </Tab.Panel>
    <Tab.Panel label='上傳'>
      <div>上傳內容</div>
    </Tab.Panel>
  </Tab>
);
```

## Props

### `Tab`

| 名稱       | 型別        | 說明                 |
| :--------- | :---------- | :------------------- |
| `children` | `ReactNode` | 放入多個 `Tab.Panel` |

`Tab` 會讀取每個 `Tab.Panel` 的 props，產生 `TabsList`（分頁按鈕）與 `TabsContent`（面板）。

### `Tab.Panel`

| 名稱             | 型別        | 必填 | 預設值  | 說明                                               |
| :--------------- | :---------- | :--: | :------ | :------------------------------------------------- |
| `label`          | `string`    |  是  | —       | 分頁標籤文字（同時是無障礙的 `aria-label`）        |
| `children`       | `ReactNode` |  否  | —       | 面板內容                                           |
| `id`             | `string`    |  否  | —       | 加在分頁按鈕上的 id，可用來以程式切換分頁          |
| `defaultChecked` | `boolean`   |  否  | `false` | 是否預設選取這個分頁                               |

## 行為說明

- 面板內容永遠會被渲染（`forceMount` + 非作用中時 `hidden`），切換分頁不會讓內容卸載。
- 預設選取第一個 `defaultChecked` 的分頁；都沒有設定時選第一個。
- `label` 同時是分頁的 value，所以同一組 `Tab` 內的 `label` 不可重複。

## 以程式切換分頁

對指定 `id` 的分頁按鈕觸發 `click()`：

```tsx
document.querySelector<HTMLButtonElement>('#Manage')?.click();
```

（舊版 `album/upload.tsx` 用過這招；目前相簿已不使用 `Tab`。）

## 注意事項

- 每組 `Tab` 的狀態各自獨立，同一畫面可以放多組（舊版 radio `name='tab'` 共用的限制已不存在）。
- `id` 在整個頁面必須唯一。
