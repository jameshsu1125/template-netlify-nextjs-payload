import { s3Storage } from '@payloadcms/storage-s3';

const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;

// Cloudflare R2 相容 S3 API。@payloadcms/storage-r2 只能在 Cloudflare Workers 使用
export const r2Storage = s3Storage({
  // 四個變數都有值才啟用；沒設定時檔案存在本機
  enabled: Boolean(R2_ACCOUNT_ID && R2_BUCKET && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY),
  // 不論有沒有啟用，資料表欄位都一樣，migration 才不會因環境而不同
  alwaysInsertFields: true,
  bucket: R2_BUCKET || '',
  // 由瀏覽器直接傳到 R2，避開 Netlify Functions 約 4.5MB 的上限；bucket 要設定 CORS
  clientUploads: true,
  collections: {
    // bucket 保持不公開：先通過 Payload 的權限檢查，再轉到 5 分鐘內有效的下載網址
    media: { signedDownloads: { expiresIn: 300 } },
  },
  config: {
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID || '',
      secretAccessKey: R2_SECRET_ACCESS_KEY || '',
    },
    // SDK 預設會把空內容的 checksum 簽進上傳網址，瀏覽器直傳時會對不上
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  },
});
