import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

// CONTEXT、URL、DEPLOY_PRIME_URL 是 Netlify 建置時才有的變數，所以在這裡算好寫進程式
const { SITE_URL, CONTEXT = 'production', URL: MAIN_URL, DEPLOY_PRIME_URL } = process.env;
const isProduction = CONTEXT === 'production';
// 預設不讓搜尋引擎收錄；要設定 SITE_URL，而且是正式部署才開放
const isIndexable = isProduction && Boolean(SITE_URL);
const siteUrl = (isProduction && (SITE_URL || MAIN_URL)) || DEPLOY_PRIME_URL || '';
// 後台經由 Cloudflare 轉送，瀏覽器的網址和 Netlify 收到的不同，要列為可信任才能存檔
const { ADMIN_URL = '' } = process.env;
const allowedOrigins = URL.canParse(ADMIN_URL) ? [new URL(ADMIN_URL).host] : [];
const noindex = [{ key: 'X-Robots-Tag', value: 'noindex' }];

const nextConfig: NextConfig = {
  env: {
    BUILD_SITE_URL: siteUrl.replace(/\/+$/, ''),
    BUILD_INDEXABLE: String(isIndexable),
  },
  headers: async () =>
    isIndexable
      ? [
          { source: '/admin/:path*', headers: noindex },
          { source: '/preview/:path*', headers: noindex },
        ]
      : [{ source: '/:path*', headers: noindex }],
  // 升級 next 前要先確認 Payload 支援的版本範圍，不讓工具自動提示升級
  experimental: { agentUpgrade: false, serverActions: { allowedOrigins } },
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
