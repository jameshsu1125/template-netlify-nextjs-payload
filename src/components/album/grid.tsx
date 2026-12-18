import useSearch from '@/hooks/useSearch';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { memo, useContext, useEffect, useRef } from 'react';
import { MdDeleteOutline } from 'react-icons/md';
import { FaRegImages } from 'react-icons/fa6';
import { AlbumContext, fileName, folderNames, removeKey } from './config';
import Item from './item';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Card, CardContent } from '@/components/ui/card';

const MAX_AVATAR = 5;

const Grid = memo(() => {
  const [context] = useContext(Context);
  const [state, setState] = useContext(AlbumContext);
  const folder = context[ActionType.Album].folder;
  const [respond, fetch] = useSearch();

  // the folder the latest request was sent for
  const asked = useRef(folder);
  asked.current = folder;

  // a new folder starts with nothing selected
  useEffect(() => {
    setState((S) => ({ ...S, selected: [], detail: null }));
  }, [folder]);

  useEffect(() => {
    if (state.reload) fetch({ folder });
  }, [state.reload]);

  // the grid already knows the sub folders, hand them to the tree
  useEffect(() => {
    if (respond?.res && asked.current === folder) {
      const names = folderNames(respond.data);
      setState((S) => ({ ...S, tree: { ...S.tree, [folder]: names } }));
    }
  }, [respond]);

  const count = state.selected.length;
  const data = respond?.res ? respond.data || [] : [];
  // selected images in the order they were picked
  const picked = state.selected
    .map((key) => data.find((item) => removeKey(item) === key))
    .filter((item) => item !== undefined);

  return (
    <div className='flex min-w-0 flex-1 flex-col gap-3'>
      <div
        role='status'
        className='bg-card sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm'
      >
        <div className='flex -space-x-3'>
          {count === 0 && (
            <Avatar className='ring-card size-9 ring-2'>
              <AvatarFallback className='text-muted-foreground'>
                <FaRegImages />
              </AvatarFallback>
            </Avatar>
          )}
          {picked.slice(0, MAX_AVATAR).map((item) => (
            <Avatar key={removeKey(item)} className='ring-card size-9 ring-2'>
              <AvatarImage src={item.secure_url} alt={fileName(item)} className='object-cover' />
            </Avatar>
          ))}
          {state.selected.length > MAX_AVATAR && (
            <Avatar className='ring-card size-9 ring-2'>
              <AvatarFallback className='bg-foreground text-background text-xs'>
                +{state.selected.length - MAX_AVATAR}
              </AvatarFallback>
            </Avatar>
          )}
        </div>
        <span className={count ? 'flex-1' : 'text-muted-foreground flex-1'}>
          {count ? `已選 ${count} 張` : '勾選縮圖下方的方塊，可以一次選取多張'}
        </span>
        <ButtonGroup>
          <Button
            variant='outline'
            size='sm'
            disabled={!count}
            onClick={() => setState((S) => ({ ...S, selected: [] }))}
          >
            取消選取
          </Button>
          <Button
            variant='destructive'
            size='sm'
            disabled={!count}
            onClick={() =>
              setState((S) => ({
                ...S,
                confirm: {
                  title: '刪除圖片',
                  body: `確定要刪除選取的 ${S.selected.length} 張圖片嗎？此動作無法復原。`,
                  public_id: S.selected,
                },
              }))
            }
          >
            <MdDeleteOutline />
            刪除
          </Button>
        </ButtonGroup>
      </div>
      {respond && !respond.res && (
        <Alert variant='destructive'>
          <AlertDescription className='text-current'>{respond.msg || '讀取失敗'}</AlertDescription>
        </Alert>
      )}
      {respond?.res && data.length === 0 && (
        <Card className='border-dashed shadow-none'>
          <CardContent className='flex flex-col items-center gap-2 py-12 text-center'>
            <FaRegImages className='text-muted-foreground/60 size-10' />
            <h3 className='text-base font-semibold'>這個資料夾是空的</h3>
            <p className='text-muted-foreground text-sm'>把圖片拖到這裡，或按右上角的「上傳」</p>
          </CardContent>
        </Card>
      )}
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]'>
        {data.map((item) => (
          <Item key={item.public_id || item.secure_url} item={item} />
        ))}
      </div>
    </div>
  );
});
export default Grid;
