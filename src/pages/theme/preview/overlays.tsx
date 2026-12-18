import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { memo } from 'react';
import { useScope } from './scope';
import Section from './section';

/**
 * 彈出類元件：都會 portal 到 body，所以每個 *Content 都要套上預覽的變數（useScope）。
 * 一律點了才開，不常駐（開著的 Dialog / Sheet 會蓋住整個後台）。
 */
const Overlays = memo(() => {
  const { style, className } = useScope();
  const scoped = (extra?: string) => ({ style, className: cn(className, extra) });

  return (
    <Section
      title='彈出'
      description='Dialog、AlertDialog、Sheet、Drawer、Popover、HoverCard、Tooltip、DropdownMenu、ContextMenu（點擊開啟）'
    >
      <div className='flex flex-wrap gap-2'>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant='outline'>Dialog</Button>
          </DialogTrigger>
          <DialogContent {...scoped('sm:max-w-md')}>
            <DialogHeader>
              <DialogTitle>編輯個人資料</DialogTitle>
              <DialogDescription>修改後按儲存。</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor='preview-dialog-name'>名稱</FieldLabel>
                <Input id='preview-dialog-name' defaultValue='James' />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant='outline'>取消</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>儲存</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant='outline'>AlertDialog</Button>
          </AlertDialogTrigger>
          <AlertDialogContent {...scoped()}>
            <AlertDialogHeader>
              <AlertDialogTitle>確定要刪除嗎？</AlertDialogTitle>
              <AlertDialogDescription>刪除後無法復原。</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction>刪除</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant='outline'>Sheet</Button>
          </SheetTrigger>
          <SheetContent {...scoped()}>
            <SheetHeader>
              <SheetTitle>篩選</SheetTitle>
              <SheetDescription>從右側滑出的面板。</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <SheetClose asChild>
                <Button>套用</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        <Drawer>
          <DrawerTrigger asChild>
            <Button variant='outline'>Drawer</Button>
          </DrawerTrigger>
          <DrawerContent {...scoped()}>
            <DrawerHeader>
              <DrawerTitle>今天的目標</DrawerTitle>
              <DrawerDescription>從底部拉出的面板，可以往下滑關閉。</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button>完成</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      <div className='flex flex-wrap gap-2'>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline'>Popover</Button>
          </PopoverTrigger>
          <PopoverContent {...scoped('flex flex-col gap-2')}>
            <p className='text-sm font-medium'>尺寸</p>
            <p className='text-muted-foreground text-sm'>設定圖層的寬與高。</p>
          </PopoverContent>
        </Popover>

        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant='link'>@shadcn</Button>
          </HoverCardTrigger>
          <HoverCardContent {...scoped('flex gap-3')}>
            <Avatar>
              <AvatarFallback>SC</AvatarFallback>
            </Avatar>
            <div className='flex flex-col gap-1 text-sm'>
              <span className='font-medium'>shadcn</span>
              <span className='text-muted-foreground'>滑過就會出現的卡片。</span>
            </div>
          </HoverCardContent>
        </HoverCard>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant='outline'>Tooltip</Button>
          </TooltipTrigger>
          <TooltipContent {...scoped()}>加入收藏</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline'>DropdownMenu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent {...scoped('w-48')}>
            <DropdownMenuLabel>我的帳號</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem>
                個人資料 <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>帳單</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive'>登出</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ContextMenu>
        <ContextMenuTrigger className='text-muted-foreground flex h-24 items-center justify-center rounded-md border border-dashed text-sm'>
          在這裡按右鍵（ContextMenu）
        </ContextMenuTrigger>
        <ContextMenuContent {...scoped('w-48')}>
          <ContextMenuItem>
            上一頁 <ContextMenuShortcut>⌘[</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            重新整理 <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked>顯示書籤列</ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
    </Section>
  );
});
export default Overlays;
