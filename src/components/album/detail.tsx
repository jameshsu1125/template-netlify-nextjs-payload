import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Spinner } from '@/components/ui/spinner';
import { Context } from '@/settings/constant';
import { ActionType, AlertType } from '@/settings/type';
import { useCopyToClipboard } from '@uidotdev/usehooks';
import { memo, useContext } from 'react';
import { FaArrowUpRightFromSquare, FaCopy, FaPlus, FaRegImage, FaXmark } from 'react-icons/fa6';
import { MdDeleteOutline } from 'react-icons/md';
import { AlbumContext, fileName } from './config';
import { useImageSize } from './item';

const PANEL =
  'bg-card text-card-foreground flex w-full shrink-0 flex-col overflow-hidden rounded-lg border lg:sticky lg:top-0 lg:w-72';
// fixed height, so a tall or wide image never changes the panel size
const FIGURE = 'bg-muted relative flex h-48 items-center justify-center';
const BODY = 'flex flex-col gap-3 p-4';

const Detail = memo(() => {
  const [, setContext] = useContext(Context);
  const [state, setState] = useContext(AlbumContext);
  const [, copy] = useCopyToClipboard();
  const item = state.detail;
  const size = useImageSize(item);
  // the panel is always on screen so picking an image never shifts the layout
  if (!item)
    return (
      <aside className={PANEL}>
        <figure className={FIGURE}>
          <FaRegImage className='text-muted-foreground/40 size-12' />
        </figure>
        <div className={BODY}>
          <h3 className='text-muted-foreground text-base font-semibold'>圖片資訊</h3>
          <p className='text-muted-foreground text-sm'>點一張縮圖，這裡會顯示尺寸、路徑與操作。</p>
          <div className='flex flex-col items-stretch'>
            <Button variant='secondary' disabled>
              {state.mode === 'picker' ? '插入' : '複製網址'}
            </Button>
          </div>
        </div>
      </aside>
    );

  const name = fileName(item);
  const path = item.folder ? `${item.folder}/${name}` : name;

  const onCopy = async () => {
    try {
      await copy(item.secure_url);
      setContext({
        type: ActionType.Alert,
        state: { enabled: true, body: '網址已經複製到剪貼簿', type: AlertType.Success },
      });
    } catch {
      setContext({
        type: ActionType.Alert,
        state: { enabled: true, body: '剪貼簿功能不支援', type: AlertType.Error },
      });
    }
  };

  const onInsert = () => {
    setContext({ type: ActionType.Album, state: { copiedText: item.secure_url } });
    setContext({ type: ActionType.Modal, state: { enabled: false } });
  };

  const remove = () =>
    setState((S) => ({
      ...S,
      confirm: {
        title: '刪除圖片',
        body: `確定要刪除「${name}」嗎？此動作無法復原。`,
        public_id: [item.public_id],
      },
    }));

  return (
    <aside className={PANEL}>
      <figure className={FIGURE}>
        <img src={item.secure_url} alt={name} className='size-full object-contain' />
        <Button
          variant='secondary'
          size='icon-sm'
          className='absolute top-2 right-2 rounded-full'
          aria-label='關閉'
          onClick={() => setState((S) => ({ ...S, detail: null }))}
        >
          <FaXmark />
        </Button>
      </figure>
      <div className={BODY}>
        <h3 className='text-base font-semibold break-all'>{name}</h3>
        <ul className='divide-y'>
          <li className='flex items-center gap-3 py-2'>
            <span className='text-muted-foreground w-8 shrink-0 text-xs'>尺寸</span>
            <span className='text-sm'>
              {size.width && size.height ? `${size.width} × ${size.height}` : <Spinner />}
            </span>
          </li>
          <li className='flex items-center gap-3 py-2'>
            <span className='text-muted-foreground w-8 shrink-0 text-xs'>路徑</span>
            <span className='text-sm break-all'>{path}</span>
          </li>
        </ul>
        <div className='flex flex-col items-stretch gap-2'>
          {state.mode === 'picker' ? (
            <Button onClick={onInsert}>
              <FaPlus />
              插入
            </Button>
          ) : (
            <Button onClick={onCopy}>
              <FaCopy />
              複製網址
            </Button>
          )}
          <ButtonGroup className='w-full'>
            <Button asChild variant='outline' size='sm' className='flex-1'>
              <a href={item.secure_url} target='_blank' rel='noreferrer'>
                <FaArrowUpRightFromSquare />
                開新分頁
              </a>
            </Button>
            <Button
              variant='outline'
              size='sm'
              className='text-destructive hover:text-destructive flex-1'
              onClick={remove}
            >
              <MdDeleteOutline />
              刪除
            </Button>
          </ButtonGroup>
        </div>
      </div>
    </aside>
  );
});
export default Detail;
