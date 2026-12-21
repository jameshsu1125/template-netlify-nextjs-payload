import { notFound } from 'next/navigation';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { findPastEvents } from '@/lib/listings';
import { EventList } from './event-list';

const getPageHref = (page: number) => (page === 1 ? '/events' : `/events/page/${page}`);

/** 歷史活動與分頁；第 1 頁沒有資料時不顯示，其他頁顯示 404 */
export const PastEvents = async ({ page }: { page: number }) => {
  const { docs, totalPages } = await findPastEvents(page);
  if (docs.length === 0) return page === 1 ? null : notFound();

  return (
    <section className='flex flex-col gap-4'>
      <h2 className='text-xl font-semibold'>歷史活動</h2>
      <EventList events={docs} />
      {totalPages > 1 && (
        <Pagination aria-label='歷史活動分頁'>
          <PaginationContent>
            {page > 1 && (
              <PaginationItem>
                <PaginationLink href={getPageHref(page - 1)} rel='prev' size='default'>
                  上一頁
                </PaginationLink>
              </PaginationItem>
            )}
            <PaginationItem className='text-muted-foreground px-3 text-sm'>
              第 {page} / {totalPages} 頁
            </PaginationItem>
            {page < totalPages && (
              <PaginationItem>
                <PaginationLink href={getPageHref(page + 1)} rel='next' size='default'>
                  下一頁
                </PaginationLink>
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </section>
  );
};
