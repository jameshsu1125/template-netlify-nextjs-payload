import { cache } from 'react';
import { draftMode, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { findBySlug, getUser, type TContentCollection } from './content';

const decodeSlug = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return notFound();
  }
};

const load = cache(async (collection: TContentCollection, rawSlug: string) => {
  const { isEnabled } = await draftMode();
  // 預覽時每次都重新確認登入；只有預覽 cookie、沒有登入的人看不到草稿
  const user = isEnabled ? await getUser(await headers()) : null;
  return findBySlug(collection, decodeSlug(rawSlug), { draft: isEnabled, user });
});

/** 讀取目前網址的內容，找不到就顯示 404。同一個請求只查一次 */
export const loadContent = async <T extends TContentCollection>(collection: T, slug: string) =>
  ((await load(collection, slug)) ?? notFound()) as NonNullable<
    Awaited<ReturnType<typeof findBySlug<T>>>
  >;
