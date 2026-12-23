import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext';
import type { Metadata } from 'next';
import type { Event, Media } from '@/payload-types';
import { getFilePath } from './content';
import { SITE } from '@/settings/site';

const DESCRIPTION_LENGTH = 120;

/** 用內文開頭當描述；`prefix` 放在最前面，都沒有文字時用網站描述 */
export const getDescription = (content: Event['content'], prefix = ''): string => {
  const text = [prefix, content ? convertLexicalToPlaintext({ data: content }) : '']
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const characters = Array.from(text);
  return characters.length > DESCRIPTION_LENGTH
    ? `${characters.slice(0, DESCRIPTION_LENGTH).join('')}…`
    : text || SITE.description;
};

/** 每個公開頁共用的 metadata：標題、描述、固定網址與分享預覽 */
export const buildMetadata = ({
  title,
  description = SITE.description,
  path,
  image,
  type = 'website',
}: {
  /** 首頁不用給，會用網站名稱 */
  title?: string;
  description?: string;
  path: string;
  image?: number | Media | null;
  type?: 'website' | 'article';
}): Metadata => {
  const { filename, alt } = typeof image === 'object' ? (image ?? {}) : {};
  const url = filename && getFilePath(filename);
  return {
    // 不能回傳 undefined，否則會蓋掉 layout 的預設標題，頁面就沒有 <title>
    title: title ?? { absolute: SITE.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      title: title ?? SITE.title,
      description,
      url: path,
      siteName: SITE.title,
      images: url ? [{ url, alt: alt ?? undefined }] : undefined,
    },
    twitter: { card: url ? 'summary_large_image' : 'summary' },
  };
};
