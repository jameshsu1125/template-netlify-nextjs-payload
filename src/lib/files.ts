import { posix } from 'node:path';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import config from '@payload-config';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import { findPublishedFileIds } from '@/access/media';
import { DOWNLOAD_EXPIRES_IN, IS_R2_ENABLED, R2_BUCKET_NAME, R2_CLIENT_CONFIG } from '@/storage';
import { PUBLIC_FILES_TAG } from './revalidate';

const HOUR = 60 * 60;

// 內容異動時由 revalidateHooks 立即更新。`hour` 只用來當快取的 key：
// 萬一更新失敗，換到下一個小時就會重查，已下架的檔案不會一直公開
const getPublicFiles = unstable_cache(
  async (hour: number) => {
    void hour;
    const payload = await getPayload({ config });
    const ids = await findPublishedFileIds(payload);
    if (ids.length === 0) return [];
    const { docs } = await payload.find({
      collection: 'media',
      where: { id: { in: ids } },
      select: { filename: true, prefix: true, _objectKey: true },
      depth: 0,
      pagination: false,
    });
    // 瀏覽器直傳的檔案存在 `_objectKey` 資料夾下，少了它會找不到檔案
    return docs.map(({ filename, prefix, _objectKey }) => ({
      filename,
      folder: posix.join(prefix ?? '', _objectKey ?? ''),
    }));
  },
  ['public-files'],
  { tags: [PUBLIC_FILES_TAG], revalidate: HOUR },
);

let client: S3Client | undefined;

/** 可公開的檔案回傳 R2 的短效下載網址；不公開、不存在或沒有設定 R2 時回傳 null */
export const getPublicFileUrl = async (filename: string): Promise<string | null> => {
  if (!IS_R2_ENABLED) return null;
  const files = await getPublicFiles(Math.floor(Date.now() / 1000 / HOUR));
  const file = files.find((item) => item.filename === filename);
  if (!file) return null;

  client ??= new S3Client(R2_CLIENT_CONFIG);
  const Key = posix.join(file.folder, filename);
  return getSignedUrl(client, new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key }), {
    expiresIn: DOWNLOAD_EXPIRES_IN,
  });
};
