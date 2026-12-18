import type { TColorKey, TThemeParams } from '@/settings/theme';

/** 色盤：每列四格，順序同 daisyUI theme generator */
export const COLOR_ROWS: { key: TColorKey; label?: string; contentOf?: TColorKey }[][] = [
  [
    { key: 'base-100', label: '100' },
    { key: 'base-200', label: '200' },
    { key: 'base-300', label: '300' },
    { key: 'base-content', contentOf: 'base-100' },
  ],
  [
    { key: 'primary' },
    { key: 'primary-content', contentOf: 'primary' },
    { key: 'secondary' },
    { key: 'secondary-content', contentOf: 'secondary' },
  ],
  [
    { key: 'accent' },
    { key: 'accent-content', contentOf: 'accent' },
    { key: 'neutral' },
    { key: 'neutral-content', contentOf: 'neutral' },
  ],
  [
    { key: 'info' },
    { key: 'info-content', contentOf: 'info' },
    { key: 'success' },
    { key: 'success-content', contentOf: 'success' },
  ],
  [
    { key: 'warning' },
    { key: 'warning-content', contentOf: 'warning' },
    { key: 'error' },
    { key: 'error-content', contentOf: 'error' },
  ],
];

/** 每個顏色在畫面上影響到哪裡（tooltip 說明） */
export const COLOR_HINTS: Partial<Record<TColorKey, string>> = {
  'base-100': '背景、卡片、選單',
  'base-200': '側邊欄、muted 底色',
  'base-300': '目前沒有對應（保留 daisyUI 參數）',
  'base-content': '文字；也用來混出邊框、hover、次要文字',
  primary: '主要按鈕、連結、focus 外框',
  secondary: 'secondary 按鈕、Badge',
  accent: 'Toggle / ToggleGroup 的按下狀態',
  neutral: 'Tooltip',
  info: 'info Alert',
  success: 'success Alert / Badge',
  warning: 'warning Alert',
  error: 'destructive 按鈕、Alert、Badge',
};

export type TRadiusKey = keyof TThemeParams['radius'];

export const RADIUS_ROWS: { key: TRadiusKey; label: string; hint: string }[] = [
  { key: 'box', label: '區塊', hint: 'Card、Dialog、Alert、選單' },
  { key: 'field', label: '欄位', hint: 'Button、Input、Select、Toggle' },
  { key: 'selector', label: '選取', hint: 'Checkbox、Badge' },
];

export const RADIUS_OPTIONS = ['0rem', '0.25rem', '0.5rem', '1rem', '2rem'];

export const BORDER_OPTIONS = ['0.5px', '1px', '1.5px', '2px'];
