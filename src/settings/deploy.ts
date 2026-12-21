// 這兩個值在建置時由 next.config.ts 算好並寫進程式
/** 網站的正式網址，用於固定網址、分享預覽與 sitemap */
export const SITE_URL = process.env.BUILD_SITE_URL || 'http://localhost:3000';

/** 是否讓搜尋引擎收錄；只有設定 SITE_URL 的正式部署才會是 true */
export const IS_INDEXABLE = process.env.BUILD_INDEXABLE === 'true';
