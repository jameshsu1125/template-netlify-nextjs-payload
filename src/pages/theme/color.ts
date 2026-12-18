// 顏色轉換：<input type='color'> 只吃 #rrggbb，而 daisyUI 的值是 oklch()
// 只做「oklch / hex → hex」這個方向；使用者在色盤選的新顏色直接存 hex（CSS 與 color-mix 都支援）

const HEX_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const parseNumber = (text: string, percentScale: number) => {
  const value = parseFloat(text);
  if (Number.isNaN(value)) return undefined;
  return text.trim().endsWith('%') ? (value / 100) * percentScale : value;
};

const toHexChannel = (linear: number) => {
  const clamped = Math.min(1, Math.max(0, linear));
  const srgb = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, srgb)) * 255)
    .toString(16)
    .padStart(2, '0');
};

const oklchToHex = (l: number, c: number, h: number) => {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);

  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  const r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const bl = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;

  return `#${toHexChannel(r)}${toHexChannel(g)}${toHexChannel(bl)}`;
};

/** 任一支援的顏色字串 → #rrggbb；無法解析時回傳 undefined */
export const toHex = (value: string): string | undefined => {
  const text = value.trim();
  if (HEX_PATTERN.test(text)) {
    if (text.length === 4) {
      return `#${[...text.slice(1)].map((ch) => ch + ch).join('')}`.toLowerCase();
    }
    return text.toLowerCase();
  }

  const match = text.match(/^oklch\(\s*([^\s/)]+)\s+([^\s/)]+)\s+([^\s/)]+)/i);
  if (!match) return undefined;
  const l = parseNumber(match[1], 1);
  const c = parseNumber(match[2], 0.4);
  const h = parseFloat(match[3]);
  if (l === undefined || c === undefined || Number.isNaN(h)) return undefined;
  return oklchToHex(l, c, h);
};

/** 使用者手動輸入的顏色是否有效（交給瀏覽器判斷，支援任何 CSS 顏色語法） */
export const isValidColor = (value: string) =>
  value.trim() !== '' && typeof CSS !== 'undefined' && CSS.supports('color', value.trim());
