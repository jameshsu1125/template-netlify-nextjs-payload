import Link from 'next/link';
import { EventList } from '@/components/content/event-list';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { Item, ItemContent, ItemTitle } from '@/components/ui/item';
import { getContentPath } from '@/lib/content';
import { findPages, findUpcomingEvents } from '@/lib/listings';
import { buildMetadata } from '@/lib/seo';
import { SITE } from '@/settings/site';

const HOME_EVENTS = 3;

// 發布時會立即更新；每小時重新產生一次，是為了移除已結束的活動
export const revalidate = 3600;

export const metadata = buildMetadata({ path: '/' });

const HomePage = async () => {
  const [events, pages] = await Promise.all([findUpcomingEvents(HOME_EVENTS), findPages()]);

  return (
    <Container className='flex flex-col gap-12'>
      <section className='flex flex-col gap-4'>
        <h1 className='text-3xl font-semibold text-balance sm:text-4xl'>{SITE.title}</h1>
        <p className='text-muted-foreground text-lg'>{SITE.description}</p>
      </section>
      <section className='flex flex-col gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <h2 className='text-xl font-semibold'>近期活動</h2>
          <Button asChild variant='ghost' size='sm'>
            <Link href='/events'>全部活動</Link>
          </Button>
        </div>
        {events.length > 0 ? (
          <EventList events={events} />
        ) : (
          <p className='text-muted-foreground'>目前沒有近期活動</p>
        )}
      </section>
      {pages.length > 0 && (
        <section className='flex flex-col gap-4'>
          <h2 className='text-xl font-semibold'>認識我們</h2>
          <ul className='grid gap-3 sm:grid-cols-2'>
            {pages.map(({ id, title, slug }) => (
              <li key={id}>
                <Item asChild variant='outline'>
                  <Link href={getContentPath('pages', slug)}>
                    <ItemContent className='min-w-0'>
                      <ItemTitle className='text-base wrap-anywhere'>{title}</ItemTitle>
                    </ItemContent>
                  </Link>
                </Item>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
};

export default HomePage;
