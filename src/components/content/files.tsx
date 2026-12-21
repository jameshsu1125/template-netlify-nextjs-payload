import { FileTextIcon, ImageIcon } from 'lucide-react';
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item';
import { getFilePath } from '@/lib/content';
import { formatFileSize } from '@/lib/format';
import type { Media } from '@/payload-types';

type TFile = number | Media;

// 沒有讀取權限的檔案只會有編號，直接略過
const readable = (files: TFile[]) =>
  files.filter(
    (file): file is Media & { filename: string } =>
      typeof file === 'object' && Boolean(file.filename),
  );

export const Images = ({ files }: { files: TFile[] }) =>
  readable(files).map(({ id, filename, alt, width, height }) => (
    // 檔案網址會轉到短效的簽名網址，不能交給 next/image 快取
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={id}
      src={getFilePath(filename)}
      alt={alt ?? ''}
      width={width ?? undefined}
      height={height ?? undefined}
      className='rounded-lg border'
    />
  ));

export const Attachments = ({ files }: { files: TFile[] }) => {
  const items = readable(files);
  if (items.length === 0) return null;

  return (
    <section className='flex flex-col gap-3'>
      <h2 className='text-xl font-semibold'>附件</h2>
      <ul className='flex flex-col gap-2'>
        {items.map(({ id, filename, filesize, mimeType }) => (
          <li key={id}>
            <Item asChild variant='outline' size='sm'>
              <a href={getFilePath(filename)}>
                <ItemMedia variant='icon'>
                  {mimeType?.startsWith('image/') ? <ImageIcon /> : <FileTextIcon />}
                </ItemMedia>
                <ItemContent className='min-w-0'>
                  <ItemTitle className='wrap-anywhere'>{filename}</ItemTitle>
                  {filesize ? <ItemDescription>{formatFileSize(filesize)}</ItemDescription> : null}
                </ItemContent>
              </a>
            </Item>
          </li>
        ))}
      </ul>
    </section>
  );
};
