import config from '@payload-config';
import { getPayload, type Where } from 'payload';
import { getStartOfDay } from './format';

const PAST_EVENTS_PER_PAGE = 10;

// 只拿列表需要的欄位；user 為 null，所以只會有已發布的內容
const eventQuery = {
  collection: 'events',
  select: { title: true, slug: true, startAt: true, endAt: true, format: true, location: true },
  depth: 0,
  overrideAccess: false,
  user: null,
} as const;

// 沒填結束時間的活動，過了開始當天才算結束
const upcoming = (now: Date): Where => ({
  or: [
    { endAt: { greater_than_equal: now.toISOString() } },
    {
      and: [
        { endAt: { exists: false } },
        { startAt: { greater_than_equal: getStartOfDay(now).toISOString() } },
      ],
    },
  ],
});

const past = (now: Date): Where => ({
  or: [
    { endAt: { less_than: now.toISOString() } },
    {
      and: [
        { endAt: { exists: false } },
        { startAt: { less_than: getStartOfDay(now).toISOString() } },
      ],
    },
  ],
});

/** 尚未結束的活動，最近的排前面；不給 limit 就是全部 */
export const findUpcomingEvents = async (limit = 0, now = new Date()) => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    ...eventQuery,
    where: upcoming(now),
    sort: ['startAt', 'id'],
    limit,
  });
  return docs;
};

/** 已結束的活動，最新的排前面 */
export const findPastEvents = async (page = 1, now = new Date()) => {
  const payload = await getPayload({ config });
  return payload.find({
    ...eventQuery,
    where: past(now),
    sort: ['-startAt', '-id'],
    limit: PAST_EVENTS_PER_PAGE,
    page,
  });
};

export type TEventSummary = Awaited<ReturnType<typeof findUpcomingEvents>>[number];

/** 已發布的介紹頁 */
export const findPages = async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    select: { title: true, slug: true },
    sort: ['createdAt', 'id'],
    depth: 0,
    pagination: false,
    overrideAccess: false,
    user: null,
  });
  return docs;
};

/** 所有已發布的內容，給 sitemap 用 */
export const findSitemapEntries = async () => {
  const payload = await getPayload({ config });
  const query = {
    select: { slug: true, updatedAt: true },
    depth: 0,
    pagination: false,
    overrideAccess: false,
    user: null,
  } as const;
  const [events, pages] = await Promise.all([
    payload.find({ collection: 'events', ...query }),
    payload.find({ collection: 'pages', ...query }),
  ]);
  return [
    ...pages.docs.map((doc) => ({ ...doc, collection: 'pages' as const })),
    ...events.docs.map((doc) => ({ ...doc, collection: 'events' as const })),
  ];
};
