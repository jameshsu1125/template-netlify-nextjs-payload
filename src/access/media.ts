import type { Access, BasePayload, PayloadRequest } from 'payload';
import { isStaffUser } from '.';

type TFileRef = number | { id: number } | null | undefined;

const toId = (file: TFileRef) => (typeof file === 'object' ? file?.id : file);

/**
 * 「目前已發布的內容」用到的檔案編號，也就是可公開的檔案。
 * 新增會放檔案的欄位時，這裡要一起加，否則公開頁看不到該檔案。
 */
export const findPublishedFileIds = async (
  payload: BasePayload,
  req?: PayloadRequest,
): Promise<number[]> => {
  // 主資料表存的是發布中的版本，之後另存的草稿只在版本紀錄裡，不會查到
  const shared = {
    where: { _status: { equals: 'published' } },
    depth: 0,
    pagination: false,
    req,
  } as const;
  const [events, pages] = await Promise.all([
    payload.find({
      collection: 'events',
      select: { poster: true, attachments: true },
      ...shared,
    }),
    payload.find({ collection: 'pages', select: { images: true }, ...shared }),
  ]);

  const ids = [
    ...events.docs.flatMap(({ poster, attachments }) => [poster, ...(attachments ?? [])]),
    ...pages.docs.flatMap(({ images }) => images ?? []),
  ].flatMap((file) => toId(file) ?? []);

  return [...new Set(ids)];
};

/** 未登入者只能讀可公開的檔案，每次都直接查。前台下載走有快取的 /files（lib/files.ts） */
export const publishedFilesOrStaff: Access = async ({ req }) => {
  if (isStaffUser(req.user)) return true;
  const ids = await findPublishedFileIds(req.payload, req);
  return ids.length > 0 && { id: { in: ids } };
};
