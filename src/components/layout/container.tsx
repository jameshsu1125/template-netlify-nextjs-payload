import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** 前台共用的左右留白與最大寬度；`narrow` 給以閱讀為主的頁面 */
export const Container = ({
  narrow = false,
  className,
  ...props
}: ComponentProps<'div'> & { narrow?: boolean }) => (
  <div
    className={cn('mx-auto w-full px-4 sm:px-6', narrow ? 'max-w-3xl' : 'max-w-5xl', className)}
    {...props}
  />
);
