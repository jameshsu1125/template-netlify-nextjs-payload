import type { S3ClientConfig } from '@aws-sdk/client-s3';
import { s3Storage } from '@payloadcms/storage-s3';

const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;

export const R2_BUCKET_NAME = R2_BUCKET || '';

/** 四個變數都有值才啟用；沒設定時檔案存在本機 */
export const IS_R2_ENABLED = Boolean(
  R2_ACCOUNT_ID && R2_BUCKET && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY,
);

/** 下載網址的有效秒數；檔案下架後，已取得的網址最多再有效這麼久 */
export const DOWNLOAD_EXPIRES_IN = 300;

export const R2_CLIENT_CONFIG: S3ClientConfig = {
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || '',
    secretAccessKey: R2_SECRET_ACCESS_KEY || '',
  },
  // SDK 預設會把空內容的 checksum 簽進上傳網址，瀏覽器直傳時會對不上
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
};

// Cloudflare R2 相容 S3 API。@payloadcms/storage-r2 只能在 Cloudflare Workers 使用
export const r2Storage = s3Storage({
  enabled: IS_R2_ENABLED,
  // 不論有沒有啟用，資料表欄位都一樣，migration 才不會因環境而不同
  alwaysInsertFields: true,
  bucket: R2_BUCKET_NAME,
  // 由瀏覽器直接傳到 R2，避開 Netlify Functions 約 4.5MB 的上限；bucket 要設定 CORS
  clientUploads: true,
  collections: {
    // bucket 保持不公開：先通過 Payload 的權限檢查，再轉到 5 分鐘內有效的下載網址
    media: { signedDownloads: { expiresIn: DOWNLOAD_EXPIRES_IN } },
  },
  config: R2_CLIENT_CONFIG,
});
