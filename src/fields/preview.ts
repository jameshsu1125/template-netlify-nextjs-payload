import type { GeneratePreviewURL } from 'payload';

/** 後台「預覽」按鈕的網址；還沒有網址代稱（尚未存檔）時不顯示 */
export const previewUrl =
  (collection: 'events' | 'pages'): GeneratePreviewURL =>
  ({ slug }) =>
    typeof slug === 'string' && slug
      ? `/preview?${new URLSearchParams({ collection, slug })}`
      : null;
