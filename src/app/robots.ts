import type { MetadataRoute } from 'next';
import { IS_INDEXABLE, SITE_URL } from '@/settings/deploy';

// 不收錄的規則主要靠 next.config.ts 的 X-Robots-Tag；這裡擋住爬蟲就看不到那個標頭，
// 所以 /admin 刻意不列
const robots = (): MetadataRoute.Robots =>
  IS_INDEXABLE
    ? {
        rules: {
          userAgent: '*',
          allow: '/',
          disallow: ['/api/', '/preview'],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
      }
    : { rules: { userAgent: '*', disallow: '/' } };

export default robots;
