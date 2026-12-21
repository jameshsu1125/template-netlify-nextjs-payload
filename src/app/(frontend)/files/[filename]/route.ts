import type { NextRequest } from 'next/server';
import { getPublicFileUrl } from '@/lib/files';

type TContext = { params: Promise<{ filename: string }> };

/**
 * 前台圖片與附件的下載。公開檔案用快取的清單判斷，不查資料庫；
 * 其他情況（預覽草稿、本機沒有 R2、不公開）交給 Payload，由它檢查權限。
 */
export const GET = async (_request: NextRequest, { params }: TContext) => {
  const { filename } = await params;
  const location =
    (await getPublicFileUrl(filename)) ?? `/api/media/file/${encodeURIComponent(filename)}`;
  return new Response(null, {
    status: 302,
    // 每次的下載網址不同而且很快失效，不能存起來
    headers: { Location: location, 'Cache-Control': 'private, no-store' },
  });
};
