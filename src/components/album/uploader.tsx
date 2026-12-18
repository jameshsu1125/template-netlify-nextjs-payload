import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import useUpload from '@/hooks/useUpload';
import { CAPTURE_PROPERTY } from '@/settings/config';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { memo, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { FaCheck, FaFolderPlus, FaUpload, FaXmark } from 'react-icons/fa6';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';
import { AlbumContext, dropTree, joinPath, TQueueItem } from './config';

/** shrink to CAPTURE_PROPERTY.maxWidth and encode as jpeg, same rule the old capture button used */
const compressFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, CAPTURE_PROPERTY.maxWidth / img.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', CAPTURE_PROPERTY.compress));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('無法讀取圖片'));
    };
    img.src = url;
  });

const toStorageFolder = (folder: string) => (folder === '*' ? '' : folder);

/** returns a function that queues files for upload into a folder ('*' for root) */
const useEnqueue = () => {
  const [, setState] = useContext(AlbumContext);
  return async (files: FileList | File[], folder: string) => {
    const images = Array.from(files).filter((file) => file.type.startsWith('image/'));
    const items = await Promise.all(
      images.map(async (file): Promise<TQueueItem> => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        try {
          const base64 = await compressFile(file);
          return {
            id,
            name: file.name,
            base64,
            folder: toStorageFolder(folder),
            status: 'waiting',
          };
        } catch (e) {
          return {
            id,
            name: file.name,
            base64: '',
            folder: toStorageFolder(folder),
            status: 'error',
            msg: String(e),
          };
        }
      }),
    );
    if (items.length) setState((S) => ({ ...S, queue: [...S.queue, ...items] }));
  };
};

const FileButton = ({
  className,
  children,
  onFiles,
  inputRef,
  variant = 'outline',
  size = 'sm',
  disabled = false,
}: {
  className?: string;
  children: ReactNode;
  onFiles: (files: FileList) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  variant?: 'default' | 'outline';
  size?: 'sm' | 'default';
  disabled?: boolean;
}) => (
  <label
    aria-disabled={disabled}
    className={twMerge(
      buttonVariants({ variant, size }),
      'cursor-pointer',
      disabled ? 'pointer-events-none opacity-50' : '',
      className,
    )}
  >
    {children}
    <input
      ref={inputRef}
      type='file'
      accept='image/*'
      multiple
      className='hidden'
      onChange={(e) => {
        if (e.target.files?.length) onFiles(e.target.files);
        e.target.value = '';
      }}
    />
  </label>
);

export const UploadButton = memo(() => {
  const [context] = useContext(Context);
  const enqueue = useEnqueue();
  return (
    <FileButton
      variant='default'
      onFiles={(files) => enqueue(files, context[ActionType.Album].folder)}
    >
      <FaUpload />
      上傳
    </FileButton>
  );
});

export const NewFolderButton = memo(() => {
  const [context] = useContext(Context);
  const [, setState] = useContext(AlbumContext);
  const enqueue = useEnqueue();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const folder = context[ActionType.Album].folder;
  const value = name.trim();
  const error = !value ? '' : value.includes('/') ? '名稱不能包含 /' : '';

  return (
    <>
      <Button variant='outline' size='sm' onClick={() => setOpen(true)}>
        <FaFolderPlus />
        新資料夾
      </Button>
      {/* Dialog 會 portal 到 body；在編輯器的 Modal 裡會疊在它上面 */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新資料夾</DialogTitle>
            <DialogDescription className='sr-only'>輸入資料夾名稱後選擇圖片</DialogDescription>
          </DialogHeader>
          <div className='grid gap-2'>
            <Label htmlFor='album-new-folder'>資料夾名稱</Label>
            <Input
              id='album-new-folder'
              autoFocus
              aria-invalid={!!error}
              placeholder='例如 banner'
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p
              className={twMerge('text-muted-foreground text-sm', error ? 'text-destructive' : '')}
            >
              {error ||
                `建立在「${folder === '*' ? '相簿' : folder}」底下，建立時要同時選擇第一批圖片`}
            </p>
          </div>
          <DialogFooter>
            <Button variant='ghost' onClick={() => setOpen(false)}>
              取消
            </Button>
            <FileButton
              inputRef={fileRef}
              variant='default'
              size='default'
              disabled={!value || !!error}
              onFiles={(files) => {
                enqueue(files, joinPath(folder, value));
                setState((S) => ({ ...S, tree: dropTree(S.tree, folder) }));
                setName('');
                setOpen(false);
              }}
            >
              選擇圖片並建立
            </FileButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
});

export const DropZone = memo(({ children }: { children: ReactNode }) => {
  const [context] = useContext(Context);
  const enqueue = useEnqueue();
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const folder = context[ActionType.Album].folder;

  return (
    <div
      className='relative flex min-w-0 flex-1'
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        depth.current += 1;
        setOver(true);
      }}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) e.preventDefault();
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        depth.current = 0;
        setOver(false);
        if (e.dataTransfer.files.length) enqueue(e.dataTransfer.files, folder);
      }}
    >
      {children}
      {over && (
        <div className='border-primary bg-background/90 text-primary pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-center'>
          <FaUpload className='size-8' />
          <p className='font-bold'>放開以上傳到「{folder === '*' ? '相簿' : folder}」</p>
        </div>
      )}
    </div>
  );
});

/** uploads the queue one by one and shows each item's state */
export const UploadQueue = memo(() => {
  const [state, setState] = useContext(AlbumContext);
  const [, upload] = useUpload({ silent: true });
  const busy = useRef(false);
  const { queue } = state;

  const patch = (id: string, value: Partial<TQueueItem>) =>
    setState((S) => ({
      ...S,
      queue: S.queue.map((item) => (item.id === id ? { ...item, ...value } : item)),
    }));

  useEffect(() => {
    if (busy.current) return;
    const next = queue.find((item) => item.status === 'waiting');
    if (!next) return;
    busy.current = true;
    patch(next.id, { status: 'uploading' });
    upload({ image: next.base64, folder: next.folder }).then((respond) => {
      busy.current = false;
      patch(
        next.id,
        respond.res
          ? { status: 'done', msg: undefined }
          : { status: 'error', msg: String(respond.msg) },
      );
      // last one finished: show the new files
      setState((S) =>
        S.queue.some((item) => item.status === 'waiting')
          ? S
          : { ...S, reload: S.reload + 1, tree: {} },
      );
    });
  }, [queue]);

  if (!queue.length) return null;
  const finished = queue.every((item) => item.status === 'done' || item.status === 'error');
  const doneCount = queue.filter((item) => item.status === 'done').length;

  // portal 到 body；在編輯器的 Modal（Dialog）開啟時 body 會被設成 pointer-events: none，
  // 所以這裡要 pointer-events-auto，並用 data-keep-modal 讓 Modal 不把點擊當成「點外面」而關閉
  return createPortal(
    <div data-keep-modal className='pointer-events-auto fixed right-4 bottom-4 z-[60]'>
      <div className='bg-card text-card-foreground flex w-80 flex-col gap-3 rounded-lg border p-4 shadow-lg'>
        <div className='flex items-center gap-2'>
          <h3 className='flex flex-1 items-center gap-2 text-sm font-semibold'>
            {finished ? '上傳完成' : '上傳中'}
            <Badge variant='secondary'>
              {doneCount}/{queue.length}
            </Badge>
          </h3>
          {finished && (
            <Button
              variant='ghost'
              size='icon-xs'
              aria-label='關閉'
              onClick={() => setState((S) => ({ ...S, queue: [] }))}
            >
              <FaXmark />
            </Button>
          )}
        </div>
        <Progress value={(doneCount / queue.length) * 100} />
        <ul className='-mx-1 flex max-h-56 flex-col divide-y overflow-y-auto'>
          {queue.map((item) => (
            <li key={item.id} className='flex items-center gap-3 px-1 py-2'>
              {item.base64 ? (
                <img src={item.base64} alt='' className='size-8 rounded-md object-cover' />
              ) : (
                <div className='bg-muted size-8 rounded-md' />
              )}
              <div className='min-w-0 flex-1'>
                <div className='truncate text-sm' title={item.name}>
                  {item.name}
                </div>
                {item.status === 'error' && (
                  <div className='text-destructive truncate text-xs' title={item.msg}>
                    {item.msg || '上傳失敗'}
                  </div>
                )}
              </div>
              {item.status === 'waiting' && <Badge variant='secondary'>等待</Badge>}
              {item.status === 'uploading' && <Spinner />}
              {item.status === 'done' && (
                <Badge variant='success'>
                  <FaCheck />
                  完成
                </Badge>
              )}
              {item.status === 'error' &&
                (item.base64 ? (
                  <Button
                    variant='outline'
                    size='xs'
                    onClick={() => patch(item.id, { status: 'waiting', msg: undefined })}
                  >
                    重試
                  </Button>
                ) : (
                  <Badge variant='destructive-soft'>失敗</Badge>
                ))}
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  );
});
