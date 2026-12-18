import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TTheme, themeToStyle } from '@/settings/theme';
import { PlusIcon } from 'lucide-react';
import { memo } from 'react';

type TItem = TTheme & { modified: boolean; unsaved: boolean };

type TProps = {
  custom: TItem[];
  builtin: TItem[];
  selected: string;
  onSelect: (name: string) => void;
  onAdd: () => void;
};

/** 色票：直接把主題變數套在這個元素上，所以編輯中的值也看得到 */
const Swatch = ({ theme }: { theme: TTheme }) => (
  <span
    className='bg-background flex shrink-0 items-center gap-0.5 rounded-sm border p-1'
    style={themeToStyle(theme)}
  >
    <span className='bg-primary size-2 rounded-full' />
    <span className='bg-secondary size-2 rounded-full' />
    <span className='bg-tertiary size-2 rounded-full' />
    <span className='bg-neutral size-2 rounded-full' />
  </span>
);

const Group = ({
  title,
  items,
  selected,
  onSelect,
}: {
  title: string;
  items: TItem[];
  selected: string;
  onSelect: (name: string) => void;
}) => (
  <div className='flex flex-col gap-0.5'>
    <h3 className='text-muted-foreground px-2 py-1 text-xs font-medium'>{title}</h3>
    {items.map((theme) => (
      <Button
        key={theme.name}
        variant={theme.name === selected ? 'secondary' : 'ghost'}
        size='sm'
        className='justify-start'
        aria-current={theme.name === selected ? 'true' : undefined}
        onClick={() => onSelect(theme.name)}
      >
        <Swatch theme={theme} />
        <span className='truncate'>{theme.name}</span>
        {theme.unsaved ? (
          <Badge size='sm' variant='destructive-soft' className='ml-auto'>
            未儲存
          </Badge>
        ) : (
          theme.modified && (
            <Badge size='sm' variant='outline' className='ml-auto'>
              已修改
            </Badge>
          )
        )}
      </Button>
    ))}
  </div>
);

const ThemeList = memo(({ custom, builtin, selected, onSelect, onAdd }: TProps) => (
  <div className='flex flex-col gap-3'>
    <Button variant='outline' onClick={onAdd}>
      <PlusIcon data-icon='inline-start' />
      新增主題
    </Button>
    {custom.length > 0 && (
      <Group title='自訂主題' items={custom} selected={selected} onSelect={onSelect} />
    )}
    <Group title='內建主題' items={builtin} selected={selected} onSelect={onSelect} />
  </div>
));
export default ThemeList;
