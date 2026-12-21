import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Item, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';
import { getContentPath } from '@/lib/content';
import { formatEventTime } from '@/lib/format';
import type { TEventSummary } from '@/lib/listings';

const FORMAT_LABELS = { onsite: '實體', online: '線上', hybrid: '實體＋線上' };

export const EventList = ({ events }: { events: TEventSummary[] }) => (
  <ul className='flex flex-col gap-3'>
    {events.map(({ id, title, slug, startAt, endAt, format, location }) => (
      <li key={id}>
        <Item asChild variant='outline'>
          <Link href={getContentPath('events', slug)}>
            <ItemContent className='min-w-0'>
              <ItemTitle className='flex-wrap text-base'>
                <span className='wrap-anywhere'>{title}</span>
                <Badge variant='secondary'>{FORMAT_LABELS[format]}</Badge>
              </ItemTitle>
              <ItemDescription>{formatEventTime(startAt, endAt)}</ItemDescription>
              {format !== 'online' && location && <ItemDescription>{location}</ItemDescription>}
            </ItemContent>
          </Link>
        </Item>
      </li>
    ))}
  </ul>
);
