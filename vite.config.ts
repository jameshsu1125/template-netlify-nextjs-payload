import react from '@vitejs/plugin-react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { defineConfig, loadEnv } from 'vite';
import { createHtmlPlugin } from 'vite-plugin-html';
import mkcert from 'vite-plugin-mkcert';

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, './src/pages');

  // 前台預設主題：shadcn / shadcn-dark 或任一 daisyUI 主題名稱；深色主題另加 class="dark"
  const theme = env.VITE_DEFAULT_THEME || 'shadcn';
  const daisyThemes: { name: string; scheme: string }[] = JSON.parse(
    readFileSync(resolve(__dirname, 'src/settings/themes.json'), 'utf8'),
  );
  const dark =
    theme === 'shadcn-dark' || daisyThemes.some((t) => t.name === theme && t.scheme === 'dark');

  return {
    base: './',
    root: resolve(__dirname, 'src/pages'),
    publicDir: resolve(__dirname, 'public'),
    build: {
      outDir: resolve(__dirname, 'dist'),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/pages/index.html'),
        },
      },
    },
    css: {
      preprocessorOptions: {
        less: {
          math: 'always',
          globalVars: {
            mainColor: 'red',
          },
        },
      },
    },
    plugins: [
      react(),
      mkcert(),
      createHtmlPlugin({
        minify: true,
        inject: {
          data: {
            title: env.VITE_TITLE,
            description: env.VITE_SUBSCRIPTION,
            url: env.VITE_URL,
            facebookID: env.VITE_FACEBOOK_ID,
            theme,
            themeClass: dark ? 'dark' : 'light',
          },
        },
      }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    server: {
      open: true,
      port: 5173,
      proxy: {
        '/api': 'http://localhost:8888',
      },
    },
  };
});
