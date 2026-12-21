import type { Access } from 'payload';
import { isStaffUser } from '.';

type TFileRef = number | { id: number } | null | undefined;

const toId = (file: TFileRef) => (typeof file === 'object' ? file?.id : file);

/**
 * 未登入者只能讀「目前已發布的內容」用到的檔案，下載檔案也走這條規則。
 * 每次都直接查，不另外存「是否公開」的標記，下架後才不會有沒同步到的檔案。
 * 新增會放檔案的欄位時，這裡要一起加，否則公開頁看不到該檔案。
 */
export const publishedFilesOrStaff: Access = async ({ req }) => {
  if (isStaffUser(req.user)) return true;

  // 主資料表存的是發布中的版本，之後另存的草稿只在版本紀錄裡，不會查到
  const shared = {
    where: { _status: { equals: 'published' } },
    depth: 0,
    pagination: false,
    req,
  } as const;
  const [events, pages] = await Promise.all([
    req.payload.find({
      collection: 'events',
      select: { poster: true, attachments: true },
      ...shared,
    }),
    req.payload.find({ collection: 'pages', select: { images: true }, ...shared }),
  ]);

  const ids = [
    ...events.docs.flatMap(({ poster, attachments }) => [poster, ...(attachments ?? [])]),
    ...pages.docs.flatMap(({ images }) => images ?? []),
  ].flatMap((file) => toId(file) ?? []);

  return ids.length > 0 && { id: { in: [...new Set(ids)] } };
};
