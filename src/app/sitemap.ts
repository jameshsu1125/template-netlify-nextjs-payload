import type { MetadataRoute } from 'next';
import { getContentPath } from '@/lib/content';
import { findSitemapEntries } from '@/lib/listings';
import { SITE_URL } from '@/settings/deploy';

export const revalidate = 86400;

const sitemap = async (): Promise<MetadataRoute.Sitemap> => [
  { url: `${SITE_URL}/` },
  { url: `${SITE_URL}/events` },
  ...(await findSitemapEntries()).map(({ collection, slug, updatedAt }) => ({
    url: `${SITE_URL}${getContentPath(collection, slug)}`,
    lastModified: updatedAt,
  })),
];

export default sitemap;
