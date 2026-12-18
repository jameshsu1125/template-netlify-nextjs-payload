// daisyUI 主題參數 → shadcn CSS 變數的對應規則（唯一來源）
// 前端（theme.ts、主題管理頁）與 scripts/daisy-themes.js 共用，所以寫成純 JS；型別在 themeMap.d.ts
// 對應表見 src/settings/README.md 的「主題」一節

/** daisyUI 的 20 個顏色參數，順序同 daisyUI theme generator 的色盤 */
export const COLOR_KEYS = [
  'base-100',
  'base-200',
  'base-300',
  'base-content',
  'primary',
  'primary-content',
  'secondary',
  'secondary-content',
  'accent',
  'accent-content',
  'neutral',
  'neutral-content',
  'info',
  'info-content',
  'success',
  'success-content',
  'warning',
  'warning-content',
  'error',
  'error-content',
];

const mix = (a, pct, b) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;

/** 主題參數 → shadcn 變數（含 color-scheme） */
export const themeToVars = ({ scheme, colors: c, radius, border }) => {
  const base = c['base-100'];
  const content = c['base-content'];
  const borderColor = mix(content, 15, base);
  return {
    'color-scheme': scheme,
    '--radius': radius.box,
    '--field-radius': radius.field,
    '--selector-radius': radius.selector,
    '--border-width': border,
    '--background': base,
    '--foreground': content,
    '--card': base,
    '--card-foreground': content,
    '--popover': base,
    '--popover-foreground': content,
    '--primary': c['primary'],
    '--primary-foreground': c['primary-content'],
    '--secondary': c['secondary'],
    '--secondary-foreground': c['secondary-content'],
    '--tertiary': c['accent'],
    '--tertiary-foreground': c['accent-content'],
    '--neutral': c['neutral'],
    '--neutral-foreground': c['neutral-content'],
    // 圖表（ChartContainer 的 color: 'var(--chart-1)'…）
    '--chart-1': c['primary'],
    '--chart-2': c['secondary'],
    '--chart-3': c['accent'],
    '--chart-4': c['info'],
    '--chart-5': c['warning'],
    '--muted': c['base-200'],
    '--muted-foreground': mix(content, 65, base),
    '--accent': mix(content, 10, base),
    '--accent-foreground': content,
    '--destructive': c['error'],
    '--destructive-foreground': c['error-content'],
    '--success': c['success'],
    '--success-foreground': c['success-content'],
    '--warning': c['warning'],
    '--warning-foreground': c['warning-content'],
    '--info': c['info'],
    '--info-foreground': c['info-content'],
    '--border': borderColor,
    '--input': mix(content, 22, base),
    '--ring': c['primary'],
    '--sidebar': c['base-200'],
    '--sidebar-foreground': content,
    '--sidebar-primary': c['primary'],
    '--sidebar-primary-foreground': c['primary-content'],
    '--sidebar-accent': mix(content, 10, c['base-200']),
    '--sidebar-accent-foreground': content,
    '--sidebar-border': borderColor,
    '--sidebar-ring': c['primary'],
  };
};

/** 變數 → 一段 CSS 規則 */
export const varsToCss = (selector, vars) =>
  `${selector} {\n${Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n')}\n}`;
