import config from '@payload-config';
import { getPayload, type PayloadRequest } from 'payload';
import { isStaffUser } from '@/access';

export type TContentCollection = 'events' | 'pages';

/** 公開頁的網址；代稱可能含中文，所以要編碼 */
export const getContentPath = (collection: TContentCollection, slug: string): string =>
  `${collection === 'events' ? '/events' : ''}/${encodeURIComponent(slug)}`;

/** 前台圖片與附件的網址，見 (frontend)/files */
export const getFilePath = (filename: string): string => `/files/${encodeURIComponent(filename)}`;

export const getUser = async (headers: Headers): Promise<PayloadRequest['user']> =>
  (await (await getPayload({ config })).auth({ headers })).user;

/** draft 只對後台人員有效，其他人一律只拿得到已發布的版本 */
export const findBySlug = async <T extends TContentCollection>(
  collection: T,
  slug: string,
  { draft = false, user = null }: { draft?: boolean; user?: PayloadRequest['user'] } = {},
) => {
  const isPreview = draft && isStaffUser(user);
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
    draft: isPreview,
    overrideAccess: false,
    user: isPreview ? user : null,
  });
  return docs[0] ?? null;
};
