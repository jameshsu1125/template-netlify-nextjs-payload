import { EventList } from '@/components/content/event-list';
import { PastEvents } from '@/components/content/past-events';
import { Container } from '@/components/layout/container';
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { findUpcomingEvents } from '@/lib/listings';
import { buildMetadata } from '@/lib/seo';

// 發布時會立即更新；每小時重新產生一次，是為了把結束的活動移到歷史
export const revalidate = 3600;

export const metadata = buildMetadata({
  title: '活動',
  description: '近期活動與歷史活動',
  path: '/events',
});

const EventsPage = async () => {
  const upcoming = await findUpcomingEvents();
  return (
    <Container className='flex flex-col gap-12'>
      <h1 className='text-3xl font-semibold sm:text-4xl'>活動</h1>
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
      <PastEvents page={1} />
    </Container>
  );
};

export default EventsPage;
