import { memo, useState } from 'react';
import { FaFolderTree } from 'react-icons/fa6';
import { twMerge } from 'tailwind-merge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import Breadcrumb from './breadcrumb';
import { AlbumContext, AlbumState, TAlbumMode } from './config';
import AlbumConfirm from './confirm';
import Detail from './detail';
import Grid from './grid';
import Tree from './tree';
import { DropZone, NewFolderButton, UploadButton, UploadQueue } from './uploader';

type T = {
  /** picker: used inside the editor modal, the detail panel inserts the image */
  mode?: TAlbumMode;
};

const Album = memo(({ mode = 'manage' }: T) => {
  const value = useState({ ...AlbumState, mode });
  const picker = mode === 'picker';

  return (
    <AlbumContext.Provider value={value}>
      <div className={twMerge('flex w-full flex-col gap-3', picker ? '' : 'p-5')}>
        <div className='bg-muted flex items-center gap-2 rounded-lg px-3 py-2'>
          <div className='flex w-auto min-w-0 flex-1 items-center gap-2'>
            {/* narrow screens and the modal fold the tree into a popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  className={picker ? '' : 'lg:hidden'}
                  aria-label='資料夾'
                >
                  <FaFolderTree />
                </Button>
              </PopoverTrigger>
              <PopoverContent align='start' className='max-h-80 w-64 overflow-y-auto p-0'>
                <Tree />
              </PopoverContent>
            </Popover>
            <Breadcrumb />
          </div>
          <div className='flex w-auto items-center gap-2'>
            <NewFolderButton />
            <UploadButton />
          </div>
        </div>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-start'>
          {!picker && (
            <nav className='bg-muted hidden w-60 shrink-0 rounded-lg lg:sticky lg:top-0 lg:block'>
              <Tree />
            </nav>
          )}
          <DropZone>
            <Grid />
          </DropZone>
          <Detail />
        </div>
      </div>
      <AlbumConfirm />
      <UploadQueue />
    </AlbumContext.Provider>
  );
});
export default Album;
