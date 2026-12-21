import type { CollectionConfig } from 'payload';
import { adminOnly, publishedOrStaff, staffOnly } from '../access';
import { previewUrl } from '../fields/preview';
import { slugField } from '../fields/slug';
import { urlField } from '../fields/url';
import { revalidateHooks } from '../lib/revalidate';

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: '活動', plural: '活動' },
  access: {
    create: staffOnly,
    read: publishedOrStaff,
    readVersions: staffOnly,
    update: staffOnly,
    delete: adminOnly,
  },
  admin: {
    useAsTitle: 'title',
    preview: previewUrl('events'),
    defaultColumns: ['title', 'startAt', '_status', 'updatedAt'],
  },
  defaultSort: '-startAt',
  versions: { drafts: true },
  hooks: revalidateHooks,
  fields: [
    { name: 'title', type: 'text', label: '標題', required: true },
    slugField(),
    {
      name: 'startAt',
      type: 'date',
      label: '開始時間',
      required: true,
      index: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'endAt',
      type: 'date',
      label: '結束時間',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
      validate: (value, { siblingData }) => {
        const { startAt } = siblingData as { startAt?: string };
        return !value || !startAt || new Date(value) >= new Date(startAt)
          ? true
          : '結束時間不能早於開始時間';
      },
    },
    {
      name: 'format',
      type: 'select',
      label: '舉辦方式',
      required: true,
      defaultValue: 'onsite',
      options: [
        { label: '實體', value: 'onsite' },
        { label: '線上', value: 'online' },
        { label: '實體＋線上', value: 'hybrid' },
      ],
    },
    {
      name: 'location',
      type: 'text',
      label: '地點',
      admin: { condition: (data) => data.format !== 'online' },
    },
    urlField('onlineUrl', '線上連結', {
      condition: (data) => data.format !== 'onsite',
      description: '發布後會公開；不想公開的會議連結請勿填在這裡',
    }),
    { name: 'content', type: 'richText', label: '內文' },
    {
      name: 'poster',
      type: 'upload',
      label: '海報',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image/' } },
    },
    { name: 'attachments', type: 'upload', label: '附件', relationTo: 'media', hasMany: true },
    urlField('registrationUrl', '外部報名連結'),
  ],
};
