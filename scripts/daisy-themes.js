// 把 daisyUI 的主題轉成 shadcn 變數，輸出 src/settings/themes.css 與 themes.json
// 用法：
//   mkdir -p /tmp/daisy && cd /tmp/daisy && npm pack daisyui@<版本> && tar xzf daisyui-*.tgz
//   node scripts/daisy-themes.js /tmp/daisy/package/theme src/settings <版本>
// 對應規則在 src/settings/themeMap.js（前端也用同一份），說明見 src/settings/README.md 的「主題」一節
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { COLOR_KEYS, themeToVars, varsToCss } from '../src/settings/themeMap.js';

const [, , themeDir, outDir, version] = process.argv;
if (!themeDir || !outDir || !version) {
  console.error('用法：node scripts/daisy-themes.js <daisyui/theme 資料夾> <輸出資料夾> <版本>');
  process.exit(1);
}

const files = readdirSync(themeDir)
  .filter((f) => f.endsWith('.css'))
  .sort();

const themes = files.map((file) => {
  const name = file.replace(/\.css$/, '');
  const css = readFileSync(join(themeDir, file), 'utf8');
  const v = {};
  for (const m of css.matchAll(/^\s*(--[\w-]+|color-scheme):\s*([^;]+);/gm)) v[m[1]] = m[2].trim();

  const colors = Object.fromEntries(COLOR_KEYS.map((key) => [key, v[`--color-${key}`]]));
  const missing = COLOR_KEYS.filter((key) => !colors[key]);
  if (!v['color-scheme'] || missing.length) {
    throw new Error(`parse failed: ${file} (${missing.join(', ')})`);
  }

  return {
    name,
    scheme: v['color-scheme'],
    colors,
    radius: {
      box: v['--radius-box'],
      field: v['--radius-field'],
      selector: v['--radius-selector'],
    },
    border: v['--border'],
  };
});

const header = `/*
 * 由 daisyUI ${version} 的 ${themes.length} 套主題轉換成 shadcn 變數（scripts/daisy-themes.js 自動產生，不要手改）。
 * daisyUI © Pouya Saadeghi，MIT License：https://github.com/saadeghi/daisyui
 * 對應規則在 src/settings/themeMap.js，說明見 src/settings/README.md 的「主題」一節。
 * 必須在 tailwind.config.css 之後載入（global.css），才能蓋過 :root / .dark。
 */
`;

const blocks = themes.map(({ name, ...params }) =>
  varsToCss(`[data-theme='${name}']`, themeToVars(params)),
);

writeFileSync(join(outDir, 'themes.css'), `${header}\n${blocks.join('\n\n')}\n`);
writeFileSync(join(outDir, 'themes.json'), `${JSON.stringify(themes, null, 2)}\n`);
console.log(`${themes.length} themes`);
