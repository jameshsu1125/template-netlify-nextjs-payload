import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { isStaffUser } from '@/access';
import { findBySlug, getContentPath, getUser } from '@/lib/content';

/** 後台的「預覽」按鈕會開這裡：確認登入後開啟草稿模式，再轉到公開頁 */
export const GET = async (request: NextRequest) => {
  const user = await getUser(request.headers);
  if (!isStaffUser(user)) return new Response('請先登入後台再預覽', { status: 403 });

  const collection = request.nextUrl.searchParams.get('collection');
  const slug = request.nextUrl.searchParams.get('slug');
  if ((collection !== 'events' && collection !== 'pages') || !slug) {
    return new Response('預覽網址不正確', { status: 400 });
  }
  if (!(await findBySlug(collection, slug, { draft: true, user }))) {
    return new Response('找不到內容，請先儲存草稿', { status: 404 });
  }

  (await draftMode()).enable();
  return redirect(getContentPath(collection, slug));
};
