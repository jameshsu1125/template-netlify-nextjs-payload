import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { HeadingFeature, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import { zhTw } from '@payloadcms/translations/languages/zhTw';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { Events } from './collections/Events';
import { MAX_UPLOAD_BYTES, Media } from './collections/Media';
import { Pages } from './collections/Pages';
import { Users } from './collections/Users';
import { SiteSettings } from './globals/SiteSettings';
import { r2Storage } from './storage';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
    components: {
      beforeLogin: ['/components/admin/login-notice#LoginNotice'],
      logout: { Button: '/components/admin/logout-button#LogoutButton' },
    },
  },
  collections: [Events, Pages, Media, Users],
  globals: [SiteSettings],
  db: postgresAdapter({
    // Netlify 會自動提供 NETLIFY_DB_URL；本機設在 .env.local
    pool: { connectionString: process.env.NETLIFY_DB_URL },
    // 資料表只由 migration 變更，本機與正式站走同一套流程
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      // 圖片與附件只能放在專用欄位，之後才能判斷哪些檔案屬於已發布的內容
      ...defaultFeatures.filter(
        ({ key }) => !['upload', 'relationship', 'link', 'heading'].includes(key),
      ),
      // 頁面標題已經是 h1，內文從 h2 開始
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      LinkFeature({ enabledCollections: ['events', 'pages'] }),
    ],
  }),
  // 前台用 Local API、後台用 REST API，不需要 GraphQL
  graphQL: { disable: true },
  i18n: { supportedLanguages: { 'zh-TW': zhTw }, fallbackLanguage: 'zh-TW' },
  plugins: [r2Storage],
  // 沒設定時 Payload 會在啟動時報錯
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  upload: { limits: { fileSize: MAX_UPLOAD_BYTES } },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
});
