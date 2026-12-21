import themes from './themes.json';

/** 網站基本資料：從這個模板開新專案時，先改這裡 */
export const SITE = {
  title: 'Next.js + Payload Template',
  description: '公開網站與內容後台模板',
  lang: 'zh-Hant-TW',
  /** 前台顯示日期時間用的時區 */
  timeZone: 'Asia/Taipei',
  /** 前台主選單，例如 { label: '關於我們', href: '/about' } */
  nav: [{ label: '活動', href: '/events' }] as { label: string; href: string }[],
  /** `shadcn`、`shadcn-dark`，或 themes.json 內的主題名稱 */
  theme: 'shadcn',
};

const isDark =
  SITE.theme === 'shadcn-dark' ||
  themes.some(({ name, scheme }) => name === SITE.theme && scheme === 'dark');

/** 套在 <html>；深色主題要多加 `dark` class，`dark:` 變體才會生效 */
export const THEME_PROPS = {
  'data-theme': SITE.theme,
  className: isDark ? 'dark' : undefined,
};
