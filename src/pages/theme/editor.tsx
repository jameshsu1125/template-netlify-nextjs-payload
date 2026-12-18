import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { TColorKey, TThemeParams } from '@/settings/theme';
import { RotateCcwIcon } from 'lucide-react';
import { FocusEvent, KeyboardEvent, memo } from 'react';
import { isValidColor, toHex } from './color';
import { BORDER_OPTIONS, COLOR_HINTS, COLOR_ROWS, RADIUS_OPTIONS, RADIUS_ROWS } from './config';

type TProps = {
  params: TThemeParams;
  /** 內建主題的原始參數；自訂主題為 undefined（沒有「還原單一顏色」） */
  original?: TThemeParams;
  onChange: (params: TThemeParams) => void;
};

type TColorProps = {
  colorKey: TColorKey;
  label?: string;
  value: string;
  /** content 色：在這個底色上顯示「A」 */
  background?: string;
  originalValue?: string;
  onChange: (value: string) => void;
};

const ColorSwatch = memo(
  ({ colorKey, label, value, background, originalValue, onChange }: TColorProps) => {
    // 文字框不受控（key={value}）：外部值改變時自動重設，輸入完（blur / Enter）才套用
    const commitText = (input: HTMLInputElement) => {
      if (isValidColor(input.value)) onChange(input.value.trim());
      else input.value = value;
    };

    const hint = COLOR_HINTS[colorKey];

    return (
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <button
                type='button'
                aria-label={colorKey}
                className='focus-visible:ring-ring/50 flex aspect-square w-full items-center justify-center rounded-lg border text-sm font-bold outline-none focus-visible:ring-[3px]'
                // 動態顏色：值來自主題參數，只能用 inline style
                style={background ? { background, color: value } : { background: value }}
              >
                {background ? 'A' : label}
              </button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent>
            {colorKey}
            {hint ? `：${hint}` : ''}
          </TooltipContent>
        </Tooltip>
        <PopoverContent className='flex w-64 flex-col gap-3'>
          <Label htmlFor={`color-${colorKey}`}>{colorKey}</Label>
          <input
            id={`color-${colorKey}`}
            type='color'
            className='h-24 w-full cursor-pointer rounded-md border-0 bg-transparent p-0'
            value={toHex(value) ?? '#000000'}
            onChange={(event) => onChange(event.target.value)}
          />
          <div className='flex gap-2'>
            <Input
              aria-label={`${colorKey} 色碼`}
              key={value}
              defaultValue={value}
              onBlur={(event: FocusEvent<HTMLInputElement>) => commitText(event.currentTarget)}
              onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                if (event.key === 'Enter') commitText(event.currentTarget);
              }}
            />
            {originalValue && originalValue !== value && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='outline'
                    size='icon'
                    aria-label='還原這個顏色'
                    onClick={() => onChange(originalValue)}
                  >
                    <RotateCcwIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>還原成 {originalValue}</TooltipContent>
              </Tooltip>
            )}
          </div>
          <p className='text-muted-foreground text-xs'>支援任何 CSS 顏色：oklch()、#hex、rgb()…</p>
        </PopoverContent>
      </Popover>
    );
  },
);

/** 圓角選項的示意圖：左上角的弧度 */
const Corner = ({ radius }: { radius: string }) => (
  <span
    className='border-foreground size-4 border-t-2 border-l-2'
    // 動態圓角：示意各選項的實際大小
    style={{ borderTopLeftRadius: radius }}
  />
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className='flex flex-col gap-3'>
    <h3 className='text-muted-foreground text-xs font-medium'>{title}</h3>
    {children}
  </section>
);

const Editor = memo(({ params, original, onChange }: TProps) => {
  const setColor = (key: TColorKey, value: string) =>
    onChange({ ...params, colors: { ...params.colors, [key]: value } });

  return (
    <div className='flex flex-col gap-5'>
      <Section title='顏色'>
        <div className='flex flex-col gap-2'>
          {COLOR_ROWS.map((row) => (
            <div key={row[0].key} className='grid grid-cols-4 gap-2'>
              {row.map(({ key, label, contentOf }) => (
                <div key={key} className='flex flex-col gap-1'>
                  <ColorSwatch
                    colorKey={key}
                    label={label}
                    value={params.colors[key]}
                    background={contentOf ? params.colors[contentOf] : undefined}
                    originalValue={original?.colors[key]}
                    onChange={(value) => setColor(key, value)}
                  />
                  <span className='text-muted-foreground truncate text-[10px]'>
                    {contentOf || (label && key !== 'base-100') ? '' : key.replace(/-100$/, '')}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>

      <Separator />

      <FieldSet>
        <FieldLegend variant='label'>圓角</FieldLegend>
        <FieldGroup className='gap-4'>
          {RADIUS_ROWS.map(({ key, label, hint }) => (
            <Field key={key}>
              <FieldLabel id={`radius-${key}`}>{label}</FieldLabel>
              <ToggleGroup
                type='single'
                variant='outline'
                size='sm'
                className='w-full'
                aria-labelledby={`radius-${key}`}
                value={params.radius[key]}
                onValueChange={(value) => {
                  if (value) onChange({ ...params, radius: { ...params.radius, [key]: value } });
                }}
              >
                {RADIUS_OPTIONS.map((option) => (
                  <ToggleGroupItem
                    key={option}
                    value={option}
                    aria-label={option}
                    className='flex-1'
                  >
                    <Corner radius={option} />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldDescription>
                {hint}
                {!RADIUS_OPTIONS.includes(params.radius[key]) && `（目前：${params.radius[key]}）`}
              </FieldDescription>
            </Field>
          ))}
        </FieldGroup>
      </FieldSet>

      <Separator />

      <Field>
        <FieldLabel id='theme-border'>邊框粗細</FieldLabel>
        <ToggleGroup
          type='single'
          variant='outline'
          size='sm'
          className='w-full'
          aria-labelledby='theme-border'
          value={params.border}
          onValueChange={(value) => {
            if (value) onChange({ ...params, border: value });
          }}
        >
          {BORDER_OPTIONS.map((option) => (
            <ToggleGroupItem key={option} value={option} className='flex-1 text-xs'>
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <FieldDescription>
          所有 border 的預設粗細
          {!BORDER_OPTIONS.includes(params.border) && `（目前：${params.border}）`}
        </FieldDescription>
      </Field>

      <Separator />

      <Field orientation='horizontal'>
        <Checkbox
          id='theme-dark'
          checked={params.scheme === 'dark'}
          onCheckedChange={(checked) =>
            onChange({ ...params, scheme: checked === true ? 'dark' : 'light' })
          }
        />
        <FieldContent>
          <FieldLabel htmlFor='theme-dark'>深色主題</FieldLabel>
          <FieldDescription>
            在 &lt;html&gt; 加上 dark class，讓 dark: 樣式與編輯器的 prose-invert 生效。
          </FieldDescription>
        </FieldContent>
      </Field>
    </div>
  );
});
export default Editor;
