import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EventList } from '@/components/content/event-list';
import { Container } from '@/components/layout/container';
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { findPastEvents, findUpcomingEvents } from '@/lib/listings';

type TProps = { searchParams: Promise<{ page?: string | string[] }> };

export const metadata: Metadata = { title: '活動' };

const getPageHref = (page: number) => (page === 1 ? '/events' : `/events?page=${page}`);

const EventsPage = async ({ searchParams }: TProps) => {
  const { page: value = '1' } = await searchParams;
  // 只收 1 以上的整數，亂填的頁碼一律 404
  if (typeof value !== 'string' || !/^[1-9]\d{0,5}$/.test(value)) notFound();
  const page = Number(value);

  const [upcoming, past] = await Promise.all([
    page === 1 ? findUpcomingEvents() : [],
    findPastEvents(page),
  ]);
  if (page > 1 && past.docs.length === 0) notFound();

  return (
    <Container className='flex flex-col gap-12'>
      <h1 className='text-3xl font-semibold sm:text-4xl'>活動</h1>
      {page === 1 && (
        <section className='flex flex-col gap-4'>
          <h2 className='text-xl font-semibold'>近期活動</h2>
          {upcoming.length > 0 ? (
            <EventList events={upcoming} />
          ) : (
            <Empty className='border'>
              <EmptyHeader>
                <EmptyTitle>目前沒有近期活動</EmptyTitle>
              </EmptyHeader>
            </Empty>
          )}
        </section>
      )}
      {past.docs.length > 0 && (
        <section className='flex flex-col gap-4'>
          <h2 className='text-xl font-semibold'>歷史活動</h2>
          <EventList events={past.docs} />
          {past.totalPages > 1 && (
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
                  第 {page} / {past.totalPages} 頁
                </PaginationItem>
                {page < past.totalPages && (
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
      )}
    </Container>
  );
};

export default EventsPage;
