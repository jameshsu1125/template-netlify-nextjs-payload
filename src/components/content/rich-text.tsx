import {
  LinkJSXConverter,
  RichText as PayloadRichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react';
import { getContentPath } from '@/lib/content';
import type { Event } from '@/payload-types';

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const { relationTo, value } = linkNode.fields.doc ?? {};
      // 連到未發布的內容時，未登入者只拿得到編號，沒有網址可連
      if (typeof value !== 'object' || typeof value.slug !== 'string') return '#';
      return getContentPath(relationTo === 'events' ? 'events' : 'pages', value.slug);
    },
  }),
});

export const RichText = ({ data }: { data: Event['content'] }) =>
  data ? (
    <PayloadRichText data={data} converters={converters} className='prose max-w-none' />
  ) : null;
