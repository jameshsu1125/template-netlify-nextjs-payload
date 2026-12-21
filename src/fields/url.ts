import type { TextField } from 'payload';

/** 對外連結：只收 http(s)，避免 javascript: 之類的網址被放進公開頁 */
export const urlField = (name: string, label: string, admin?: TextField['admin']): TextField => ({
  name,
  type: 'text',
  label,
  admin,
  validate: (value: unknown) => {
    if (!value) return true;
    const url = URL.parse(String(value));
    return url && ['http:', 'https:'].includes(url.protocol)
      ? true
      : '請填寫 http:// 或 https:// 開頭的完整網址';
  },
});
