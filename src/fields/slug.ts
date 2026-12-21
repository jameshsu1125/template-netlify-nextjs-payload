import type { TextField } from 'payload';

// 保留中文等各國文字，其餘符號與空白換成 -
export const slugify = (value: string): string =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

/** 網址代稱：留空時由標題產生；存檔後改標題不會跟著變，避免既有網址失效 */
export const slugField = (reserved: string[] = []): TextField => ({
  name: 'slug',
  type: 'text',
  label: '網址代稱',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: '留空會用標題自動產生' },
  hooks: {
    beforeValidate: [
      ({ value, data, originalDoc }) =>
        slugify(String(value || data?.title || originalDoc?.title || '')) || undefined,
    ],
  },
  validate: (value: unknown) => {
    if (!value) return '請填寫網址代稱';
    return reserved.includes(String(value)) ? '這個網址代稱由系統保留，請換一個' : true;
  },
});
