# button：按鈕

shadcn `Button`（`@/components/ui/button`）的薄包裝，沿用舊 API：`onClick` 不帶 event，可用 class 覆寫或追加樣式。新程式碼建議直接用 `@/components/ui/button`，可以使用 `variant`、`size`、`disabled`、`asChild`。

## 基本用法

```tsx
import Button from '@/components/button';

const Demo = () => (
  <>
    <Button onClick={() => console.log('click')}>送出</Button>

    {/* 追加 Tailwind class */}
    <Button className='w-full uppercase' onClick={() => {}}>
      Submit
    </Button>
  </>
);
```

## Props

| 名稱        | 型別         | 預設值 | 說明                              |
| :---------- | :----------- | :----- | :-------------------------------- |
| `children`  | `ReactNode`  | —      | 按鈕內容，可放文字或圖示          |
| `className` | `string`     | `''`   | 額外的 class，會與預設樣式合併    |
| `onClick`   | `() => void` | —      | 點擊事件，**不會**收到 event 物件 |

所有 Props 都是唯讀（`ReadyOnly`）。

## 行為說明

- 樣式是 shadcn `Button` 的 `default` variant，`className` 經 `cn()`（`clsx` + `twMerge`）合併，衝突時以 `className` 為準，例如 `className='p-0'` 會覆蓋預設 padding。
- 沒有 `type` 屬性，在 `<form>` 內使用時會被當成送出按鈕（瀏覽器預設 `type='submit'`）。若不想送出表單，請改用原生 `<button type='button'>`。

## 注意事項

- 目前只支援 `children`、`className`、`onClick`；需要 `disabled`、`type` 等屬性時，需要自行擴充 `index.tsx` 的 Props。
- 目前沒有任何程式碼使用這個元件。
