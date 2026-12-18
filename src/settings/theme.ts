import Storage from 'lesca-local-storage';
import { CSSProperties, useSyncExternalStore } from 'react';
import {
  COLOR_KEYS,
  TColorKey,
  TThemeParams,
  TThemeScheme,
  themeToVars,
  varsToCss,
} from './themeMap';
import DaisyThemes from './themes.json';

// 主題 = <html data-theme="名稱">；深色主題另外加 class="dark"（讓 dark: 變體、prose-invert 生效）
// 內建主題的變數：shadcn 在 tailwind.config.css，daisyUI 35 套在 themes.css（scripts/daisy-themes.js 產生）
// 主題管理頁（/admin/theme）改過或新增的主題存在 MongoDB（theme collection），
// 啟動時由 useThemes 讀回，再以 <style id='theme-overrides'> 蓋過內建值（見下方 setThemeOverrides）
// 該用哪套主題：前台 = VITE_DEFAULT_THEME；後台 = 導覽列自選 > VITE_DEFAULT_THEME
// 使用者選的主題存在 lesca-local-storage 的 `theme` 鍵：{ name: '主題名稱' }

export type { TColorKey, TThemeParams, TThemeScheme };
export type TTheme = TThemeParams & { name: string };
/** 主題名稱 → 參數。名稱是內建主題就是覆寫，否則是自訂主題 */
export type TThemeOverrides = Record<string, TThemeParams>;

const SHADCN_STATUS = {
  info: 'oklch(0.623 0.188 259.8)',
  'info-content': 'oklch(0.985 0 0)',
  success: 'oklch(0.627 0.17 149.2)',
  'success-content': 'oklch(0.985 0 0)',
  warning: 'oklch(0.769 0.165 70.08)',
  'warning-content': 'oklch(0.205 0 0)',
};

// shadcn 預設主題的編輯起點（近似 tailwind.config.css 的值）。
// 沒被覆寫時畫面仍用 tailwind.config.css 的原始變數，這裡只在主題管理頁當初始值
export const DEFAULT_THEMES: TTheme[] = [
  {
    name: 'shadcn',
    scheme: 'light',
    colors: {
      'base-100': 'oklch(1 0 0)',
      'base-200': 'oklch(0.97 0 0)',
      'base-300': 'oklch(0.922 0 0)',
      'base-content': 'oklch(0.145 0 0)',
      primary: 'oklch(0.205 0 0)',
      'primary-content': 'oklch(0.985 0 0)',
      secondary: 'oklch(0.97 0 0)',
      'secondary-content': 'oklch(0.205 0 0)',
      accent: 'oklch(0.97 0 0)',
      'accent-content': 'oklch(0.205 0 0)',
      neutral: 'oklch(0.145 0 0)',
      'neutral-content': 'oklch(1 0 0)',
      ...SHADCN_STATUS,
      error: 'oklch(0.577 0.245 27.325)',
      'error-content': 'oklch(0.985 0 0)',
    },
    radius: { box: '0.625rem', field: '0.5rem', selector: '9999px' },
    border: '1px',
  },
  {
    name: 'shadcn-dark',
    scheme: 'dark',
    colors: {
      'base-100': 'oklch(0.145 0 0)',
      'base-200': 'oklch(0.205 0 0)',
      'base-300': 'oklch(0.269 0 0)',
      'base-content': 'oklch(0.985 0 0)',
      primary: 'oklch(0.922 0 0)',
      'primary-content': 'oklch(0.205 0 0)',
      secondary: 'oklch(0.269 0 0)',
      'secondary-content': 'oklch(0.985 0 0)',
      accent: 'oklch(0.269 0 0)',
      'accent-content': 'oklch(0.985 0 0)',
      neutral: 'oklch(0.985 0 0)',
      'neutral-content': 'oklch(0.145 0 0)',
      info: 'oklch(0.707 0.165 254.624)',
      'info-content': 'oklch(0.145 0 0)',
      success: 'oklch(0.696 0.17 162.48)',
      'success-content': 'oklch(0.145 0 0)',
      warning: 'oklch(0.828 0.189 84.429)',
      'warning-content': 'oklch(0.145 0 0)',
      error: 'oklch(0.704 0.191 22.216)',
      'error-content': 'oklch(0.985 0 0)',
    },
    radius: { box: '0.625rem', field: '0.5rem', selector: '9999px' },
    border: '1px',
  },
];

export const DAISY_THEMES = DaisyThemes as TTheme[];

/** 內建主題（未套用覆寫） */
export const BUILTIN_THEMES: TTheme[] = [...DEFAULT_THEMES, ...DAISY_THEMES];

export const isBuiltinTheme = (name: string) => BUILTIN_THEMES.some((t) => t.name === name);

/** 主題名稱只允許小寫英數與 -（會寫進 CSS 選擇器） */
export const THEME_NAME_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/;

// ---- 覆寫（主題管理頁存的資料）--------------------------------------------------

const THEME_KEY = 'theme';
const OVERRIDES_KEY = 'themeOverrides';
const STYLE_ID = 'theme-overrides';

const isString = (value: unknown): value is string => typeof value === 'string' && value !== '';

// 值會被拼進全站共用的 <style>：交給瀏覽器確認是合法的 CSS 值（擋掉 `}` 之類會弄壞整段的內容）
const supports = (property: string, value: unknown) =>
  isString(value) && !/[{};<>]/.test(value) && CSS.supports(property, value);

const isThemeParams = (value: unknown): value is TThemeParams => {
  if (!value || typeof value !== 'object') return false;
  const { scheme, colors, radius, border } = value as Partial<TThemeParams>;
  return (
    (scheme === 'light' || scheme === 'dark') &&
    !!colors &&
    COLOR_KEYS.every((key) => supports('color', colors[key])) &&
    !!radius &&
    supports('border-radius', radius.box) &&
    supports('border-radius', radius.field) &&
    supports('border-radius', radius.selector) &&
    supports('border-width', border)
  );
};

/** 解析 DB / 快取的 JSON 字串，格式不對的項目直接略過 */
export const parseThemeOverrides = (text?: string | null): TThemeOverrides => {
  if (!text) return {};
  try {
    const parsed = JSON.parse(text) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([name, params]) => THEME_NAME_PATTERN.test(name) && isThemeParams(params),
      ),
    ) as TThemeOverrides;
  } catch {
    return {};
  }
};

let overrides: TThemeOverrides = {};
let themes: TTheme[] = BUILTIN_THEMES;
const listeners = new Set<() => void>();

const buildThemes = (): TTheme[] => [
  ...BUILTIN_THEMES.map((theme) => {
    const override = overrides[theme.name];
    return override ? { ...override, name: theme.name } : theme;
  }),
  ...Object.entries(overrides)
    .filter(([name]) => !isBuiltinTheme(name))
    .map(([name, params]) => ({ ...params, name })),
];

// 選擇器重複兩次提高權重，確保蓋過 themes.css 與 tailwind.config.css（不受 <style> 載入順序影響）
/** 把主題變數當 React inline style 用（只套在某個元素上，例如預覽、色票）；color-scheme 要寫成 colorScheme */
export const themeToStyle = (theme: TThemeParams): CSSProperties => {
  const { 'color-scheme': colorScheme, ...vars } = themeToVars(theme);
  return { ...vars, colorScheme } as CSSProperties;
};

export const themeToCss = (theme: TTheme) =>
  varsToCss(`[data-theme='${theme.name}'][data-theme='${theme.name}']`, themeToVars(theme));

const renderStyle = () => {
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
  }
  // 每次都移到 <head> 最後
  document.head.appendChild(style);
  style.textContent = Object.entries(overrides)
    .map(([name, params]) => themeToCss({ ...params, name }))
    .join('\n\n');
};

export const getThemeOverrides = () => overrides;
export const getThemes = () => themes;
export const findTheme = (name: string) => themes.find((theme) => theme.name === name);

const commit = (next: TThemeOverrides) => {
  overrides = next;
  themes = buildThemes();
  renderStyle();
  applyTheme(resolveTheme());
};

/**
 * 套用 DB 存的覆寫：更新 <style>、快取到 localStorage、通知訂閱者，並重新套用目前的主題
 * （useThemes 讀回時、主題管理頁儲存成功時呼叫）
 */
export const setThemeOverrides = (next: TThemeOverrides) => {
  Storage.set(OVERRIDES_KEY, { text: JSON.stringify(next) });
  commit(next);
  listeners.forEach((listener) => listener());
};

/** 啟動時先套用上次快取的覆寫，避免等 API 回來前閃一下（src/pages/index.tsx 呼叫） */
export const initThemeOverrides = () => {
  const cached = Storage.get(OVERRIDES_KEY) as { data?: { text?: string } } | undefined;
  commit(parseThemeOverrides(cached?.data?.text));
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** 目前所有主題（內建 + 覆寫 + 自訂），DB 資料更新時元件會重新渲染 */
export const useThemeList = () => useSyncExternalStore(subscribe, getThemes);

/** DB 存的覆寫，更新時元件會重新渲染 */
export const useThemeOverrides = () => useSyncExternalStore(subscribe, getThemeOverrides);

// ---- 目前選用的主題 ------------------------------------------------------------

/** 預設主題 = VITE_DEFAULT_THEME（與前台 index.html 相同）；沒設或拼錯時 shadcn-dark */
export const getDefaultTheme = () => {
  const env = import.meta.env.VITE_DEFAULT_THEME ?? '';
  return findTheme(env) ? env : 'shadcn-dark';
};

/** 使用者在導覽列自選的主題；沒選過（跟隨預設）回傳 '' */
export const getPersonalTheme = (): string => {
  const stored = Storage.get(THEME_KEY) as { data?: { name?: string } } | undefined;
  const name = stored?.data?.name;
  return name && findTheme(name) ? name : '';
};

/** 後台實際使用的主題：自選 > 預設（舊版 { checked } 格式視同沒選過） */
export const getStoredTheme = () => getPersonalTheme() || getDefaultTheme();

/** 目前網址該用的主題：後台看個人設定，前台一律用預設 */
export const resolveTheme = () =>
  location.pathname.startsWith('/admin') ? getStoredTheme() : getDefaultTheme();

export const applyTheme = (name: string) => {
  const theme = findTheme(name) ?? findTheme(getDefaultTheme()) ?? DEFAULT_THEMES[1];
  const root = document.documentElement;
  root.dataset.theme = theme.name;
  root.classList.toggle('dark', theme.scheme === 'dark');
  root.classList.toggle('light', theme.scheme === 'light');
};

/** 設定自己的主題；傳 '' 代表跟隨預設 */
export const setStoredTheme = (name: string) => {
  if (name) Storage.set(THEME_KEY, { name });
  else Storage.remove(THEME_KEY);
  applyTheme(resolveTheme());
  listeners.forEach((listener) => listener());
};

/** 自選的主題（'' = 跟隨預設），導覽列與主題管理頁的「使用」都會即時同步 */
export const usePersonalTheme = () => useSyncExternalStore(subscribe, getPersonalTheme);
