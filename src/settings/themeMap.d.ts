export type TColorKey =
  | 'base-100'
  | 'base-200'
  | 'base-300'
  | 'base-content'
  | 'primary'
  | 'primary-content'
  | 'secondary'
  | 'secondary-content'
  | 'accent'
  | 'accent-content'
  | 'neutral'
  | 'neutral-content'
  | 'info'
  | 'info-content'
  | 'success'
  | 'success-content'
  | 'warning'
  | 'warning-content'
  | 'error'
  | 'error-content';

export type TThemeScheme = 'light' | 'dark';

/** 一套主題的 daisyUI 參數 */
export type TThemeParams = {
  scheme: TThemeScheme;
  colors: Record<TColorKey, string>;
  radius: { box: string; field: string; selector: string };
  border: string;
};

export const COLOR_KEYS: TColorKey[];

export function themeToVars(params: TThemeParams): Record<string, string>;

export function varsToCss(selector: string, vars: Record<string, string>): string;
