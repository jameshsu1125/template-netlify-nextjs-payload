import type { CollectionConfig } from 'payload';
import { adminOnly, publishedOrStaff, staffOnly } from '../access';
import { previewUrl } from '../fields/preview';
import { slugField } from '../fields/slug';
import { revalidateHooks } from '../lib/revalidate';

// 介紹頁的網址在最上層，不能和既有路徑相同；新增最上層路徑時要一起加
const RESERVED_SLUGS = ['admin', 'api', 'events', 'files', 'preview'];

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: '介紹頁', plural: '介紹頁' },
  access: {
    create: staffOnly,
    read: publishedOrStaff,
    readVersions: staffOnly,
    update: staffOnly,
    delete: adminOnly,
  },
  admin: {
    useAsTitle: 'title',
    preview: previewUrl('pages'),
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  versions: { drafts: true },
  hooks: revalidateHooks,
  fields: [
    { name: 'title', type: 'text', label: '標題', required: true },
    slugField(RESERVED_SLUGS),
    { name: 'content', type: 'richText', label: '內文' },
    {
      name: 'images',
      type: 'upload',
      label: '圖片',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
    },
  ],
};
