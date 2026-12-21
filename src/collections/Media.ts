import type { CollectionConfig } from 'payload';
import { adminOnly, staffOnly } from '../access';
import { publishedFilesOrStaff } from '../access/media';
import { revalidateHooks } from '../lib/revalidate';

// 單一檔案上限；瀏覽器直傳時會寫進簽名，由 R2 強制執行
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

// 讀取權限也管下載檔案。未登入者只能讀已發布內容用到的檔案
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: '媒體', plural: '媒體' },
  access: { create: staffOnly, read: publishedFilesOrStaff, update: staffOnly, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [{ name: 'alt', type: 'text', label: '替代文字（圖片說明）' }],
  upload: {
    // 只在沒設定 R2 的本機使用；.data/ 已被 git 忽略
    staticDir: '.data/media',
    // 有清單時，Payload 會把檔案從 R2 讀回來檢查真正的格式，不只看副檔名。
    // 不收 SVG（可夾帶程式碼）與舊版 .doc／.xls／.ppt（無法可靠辨識格式）
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ],
  },
};
