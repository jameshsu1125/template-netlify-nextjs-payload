import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { THEME_NAME_PATTERN, TTheme, themeToCss } from '@/settings/theme';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { FormEvent, memo, useEffect, useState } from 'react';

type TAddProps = {
  open: boolean;
  from: string;
  exists: (name: string) => boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (name: string) => void;
};

/** 新增主題：以目前選取的主題為起點複製一份 */
export const AddThemeDialog = memo(({ open, from, exists, onOpenChange, onAdd }: TAddProps) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setError('');
    }
  }, [open]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = name.trim();
    if (!THEME_NAME_PATTERN.test(value)) {
      setError('只能用小寫英文、數字與 -，開頭不能是 -，最多 40 字');
      return;
    }
    if (exists(value)) {
      setError('已經有同名的主題');
      return;
    }
    onAdd(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={onSubmit} className='flex flex-col gap-6'>
          <DialogHeader>
            <DialogTitle>新增主題</DialogTitle>
            <DialogDescription>複製「{from}」的設定當作起點。</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor='theme-name'>主題名稱</FieldLabel>
              <Input
                id='theme-name'
                autoFocus
                placeholder='my-brand'
                value={name}
                aria-invalid={error ? true : undefined}
                onChange={(event) => {
                  setName(event.target.value);
                  setError('');
                }}
              />
              {error ? (
                <FieldError>{error}</FieldError>
              ) : (
                <FieldDescription>會寫進 data-theme，例如 my-brand、dark-blue。</FieldDescription>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type='submit'>新增</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});

type TCssProps = { theme?: TTheme; onOpenChange: (open: boolean) => void };

/** 顯示目前主題轉成的 shadcn 變數，可以複製到其他專案 */
export const CssDialog = memo(({ theme, onOpenChange }: TCssProps) => {
  const [copied, setCopied] = useState(false);
  const css = theme
    ? themeToCss(theme).replace(
        `[data-theme='${theme.name}'][data-theme='${theme.name}']`,
        `[data-theme='${theme.name}']`,
      )
    : '';

  useEffect(() => setCopied(false), [theme]);

  return (
    <Dialog open={!!theme} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>CSS：{theme?.name}</DialogTitle>
          <DialogDescription>
            shadcn 變數（已含目前尚未儲存的修改）。貼到其他 shadcn 專案的 CSS 即可使用。
          </DialogDescription>
        </DialogHeader>
        <pre className='bg-muted max-h-[60vh] overflow-auto rounded-md p-4 text-xs'>{css}</pre>
        <DialogFooter>
          <Button
            onClick={async () => {
              await navigator.clipboard.writeText(css);
              setCopied(true);
            }}
          >
            {copied ? (
              <CheckIcon data-icon='inline-start' />
            ) : (
              <CopyIcon data-icon='inline-start' />
            )}
            {copied ? '已複製' : '複製'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
