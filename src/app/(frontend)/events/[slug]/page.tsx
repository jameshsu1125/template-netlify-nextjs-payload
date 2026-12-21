import type { ReactNode } from 'react';
import {
  CalendarIcon,
  ExternalLinkIcon,
  MapPinIcon,
  VideoIcon,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import { Attachments, Images } from '@/components/content/files';
import { RichText } from '@/components/content/rich-text';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { getContentPath } from '@/lib/content';
import { formatEventTime } from '@/lib/format';
import { loadContent } from '@/lib/page-content';
import { buildMetadata, getDescription } from '@/lib/seo';

type TProps = { params: Promise<{ slug: string }> };

export const revalidate = 86400;
// 建置時不產生，第一次有人瀏覽時才產生並快取；少了它，每次瀏覽都會重新查資料庫
export const generateStaticParams = () => [];

export const generateMetadata = async ({ params }: TProps): Promise<Metadata> => {
  const event = await loadContent('events', (await params).slug);
  const { title, slug, startAt, endAt, format, location, content, poster } = event;
  const time = startAt ? formatEventTime(startAt, endAt) : '';
  return buildMetadata({
    title,
    description: getDescription(
      content,
      [time, format !== 'online' && location].filter(Boolean).join('，'),
    ),
    path: getContentPath('events', slug),
    image: poster,
    type: 'article',
  });
};

const EventInfo = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <li className='flex items-start gap-2'>
    <Icon aria-hidden className='mt-1 size-4 shrink-0' />
    <span className='wrap-anywhere'>{children}</span>
  </li>
);

const EventPage = async ({ params }: TProps) => {
  const event = await loadContent('events', (await params).slug);
  const { title, startAt, endAt, format, location, onlineUrl, registrationUrl } = event;
  return (
    <Container narrow>
      <article className='flex flex-col gap-8'>
        <header className='flex flex-col items-start gap-4'>
          <h1 className='text-3xl font-semibold text-balance sm:text-4xl'>{title}</h1>
          <ul className='text-muted-foreground flex flex-col gap-2'>
            {/* 預覽未填完的草稿時可能還沒有時間 */}
            {startAt && (
              <EventInfo icon={CalendarIcon}>{formatEventTime(startAt, endAt)}</EventInfo>
            )}
            {format !== 'online' && location && <EventInfo icon={MapPinIcon}>{location}</EventInfo>}
            {format !== 'onsite' && (
              <EventInfo icon={VideoIcon}>
                {onlineUrl ? (
                  <a href={onlineUrl} className='text-foreground underline underline-offset-4'>
                    線上參加
                  </a>
                ) : (
                  '線上舉行'
                )}
              </EventInfo>
            )}
          </ul>
          {registrationUrl && (
            <Button asChild size='lg'>
              <a href={registrationUrl}>
                前往報名
                <ExternalLinkIcon data-icon='inline-end' />
              </a>
            </Button>
          )}
        </header>
        <Images files={event.poster ? [event.poster] : []} />
        <RichText data={event.content} />
        <Attachments files={event.attachments ?? []} />
      </article>
    </Container>
  );
};

export default EventPage;
