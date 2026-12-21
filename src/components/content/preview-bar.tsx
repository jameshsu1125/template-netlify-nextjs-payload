import { draftMode } from 'next/headers';

export const PreviewBar = async () =>
  (await draftMode()).isEnabled ? (
    <div className='bg-warning text-warning-foreground flex justify-center gap-4 p-2 text-sm'>
      <span>預覽模式：可能包含尚未發布的內容</span>
      {/* 要用一般連結；next/link 會預先載入而直接關掉預覽 */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href='/preview/exit' className='underline'>
        結束預覽
      </a>
    </div>
  ) : null;
