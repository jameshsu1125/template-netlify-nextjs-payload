import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PreviewBar } from '@/components/content/preview-bar';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { IS_INDEXABLE, SITE_URL } from '@/settings/deploy';
import { SITE, THEME_PROPS } from '@/settings/site';
import '@/settings/global.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: `%s | ${SITE.title}` },
  description: SITE.description,
  robots: IS_INDEXABLE ? undefined : { index: false, follow: false },
  icons: { icon: '/img/favicon.ico', apple: '/img/apple-touch-icon.jpg' },
};

const FrontendLayout = ({ children }: { children: ReactNode }) => (
  <html lang={SITE.lang} {...THEME_PROPS}>
    <body className='flex min-h-svh flex-col'>
      <a
        href='#content'
        className='bg-background sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-3'
      >
        跳到主要內容
      </a>
      <PreviewBar />
      <SiteHeader />
      <main id='content' tabIndex={-1} className='flex-1 py-10 outline-none sm:py-14'>
        {children}
      </main>
      <SiteFooter />
    </body>
  </html>
);

export default FrontendLayout;
