import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { memo, useContext, useEffect, useState } from 'react';
import { FaEllipsisVertical, FaFolder } from 'react-icons/fa6';
import { twMerge } from 'tailwind-merge';
import { TUploadRespond } from '../../../setting/type';
import { MdDeleteOutline } from 'react-icons/md';
import { AlbumContext, fileName, joinPath, removeKey } from './config';

/** BunnyCDN answers width/height 0, measure them in the browser instead */
export const useImageSize = (item: TUploadRespond | null) => {
  const [measured, setMeasured] = useState({ url: '', width: 0, height: 0 });
  useEffect(() => {
    if (!item || item.width || item.height) return;
    const img = new Image();
    img.onload = () =>
      setMeasured({ url: item.secure_url, width: img.naturalWidth, height: img.naturalHeight });
    img.src = item.secure_url;
  }, [item]);
  if (!item) return { width: 0, height: 0 };
  if (item.width || item.height) return { width: item.width, height: item.height };
  return measured.url === item.secure_url ? measured : { width: 0, height: 0 };
};

const FolderItem = memo(({ item }: { item: TUploadRespond }) => {
  const [context, setContext] = useContext(Context);
  const [, setState] = useContext(AlbumContext);
  const folder = context[ActionType.Album].folder;
  const open = () =>
    setContext({ type: ActionType.Album, state: { folder: joinPath(folder, item.filename) } });

  return (
    <div className='bg-card hover:bg-muted flex flex-col overflow-hidden rounded-lg border ring-2 ring-transparent transition-colors'>
      <figure
        className='bg-muted flex aspect-square cursor-pointer items-center justify-center'
        onClick={open}
      >
        <FaFolder className='text-muted-foreground/60 size-14' />
      </figure>
      <div className='flex flex-row items-center gap-1 px-3 py-2'>
        <button
          type='button'
          className='min-w-0 flex-1 cursor-pointer truncate text-left text-sm font-medium'
          title={item.filename}
          onClick={open}
        >
          {item.filename}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon-xs' aria-label='更多'>
              <FaEllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-36'>
            <DropdownMenuItem
              variant='destructive'
              onSelect={() =>
                setState((S) => ({
                  ...S,
                  confirm: {
                    title: '刪除資料夾',
                    body: `確定要刪除資料夾「${item.filename}」與裡面所有的檔案嗎？`,
                    // folders carry a trailing slash, the only signal the backend uses
                    public_id: [item.public_id],
                  },
                }))
              }
            >
              <MdDeleteOutline />
              刪除資料夾
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
});

const ImageItem = memo(({ item }: { item: TUploadRespond }) => {
  const [state, setState] = useContext(AlbumContext);
  const key = removeKey(item);
  // 1-based order in which the image was picked, 0 when not picked
  const order = state.selected.indexOf(key) + 1;
  const checked = order > 0;
  const active = state.detail?.secure_url === item.secure_url;
  const name = fileName(item);

  return (
    <div className='w-full'>
      <div
        className={twMerge(
          // the ring is always there and only changes color, so selecting never shifts anything
          'bg-card flex w-full cursor-pointer flex-col overflow-hidden rounded-lg border ring-2 ring-transparent transition-colors',
          checked ? 'border-primary ring-primary' : '',
          active && !checked ? 'border-foreground/40 ring-foreground/40' : '',
        )}
        onClick={() => setState((S) => ({ ...S, detail: item }))}
      >
        <figure className='bg-muted relative aspect-square'>
          <img src={item.secure_url} alt={name} loading='lazy' className='size-full object-cover' />
          {/* inside the card, so the sticky selection bar above never covers it */}
          <Badge
            aria-hidden={!checked}
            className={twMerge(
              'absolute top-2 left-2 size-7 rounded-full p-0 font-bold shadow-sm transition',
              checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
            )}
          >
            {order || ''}
          </Badge>
        </figure>
        <div className='flex flex-row items-center gap-2 px-3 py-2'>
          <Checkbox
            aria-label={checked ? `取消選取 ${name}（第 ${order} 張）` : `選取 ${name}`}
            checked={checked}
            onClick={(e) => e.stopPropagation()}
            onCheckedChange={() =>
              setState((S) => ({
                ...S,
                selected: S.selected.includes(key)
                  ? S.selected.filter((k) => k !== key)
                  : [...S.selected, key],
              }))
            }
          />
          <span className='min-w-0 flex-1 truncate text-sm' title={name}>
            {name}
          </span>
        </div>
      </div>
    </div>
  );
});

const Item = memo(({ item }: { item: TUploadRespond }) =>
  item.resource_type === 'folder' ? <FolderItem item={item} /> : <ImageItem item={item} />,
);
export default Item;
