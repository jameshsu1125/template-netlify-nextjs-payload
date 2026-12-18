import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { BellIcon, ChevronsUpDownIcon, ShieldCheckIcon } from 'lucide-react';
import { memo } from 'react';
import Section from './section';

const FAQ = [
  { q: '可以隨時取消嗎？', a: '可以，取消後到期前仍可使用。' },
  { q: '支援哪些付款方式？', a: '信用卡與銀行轉帳。' },
  { q: '資料會備份嗎？', a: '每天自動備份，保留 30 天。' },
];

const TAGS = Array.from({ length: 30 }, (_, index) => `v1.${30 - index}.0`);

/** 版面與內容容器類元件 */
const Layout = memo(() => (
  <Section
    title='版面'
    description='Accordion、Collapsible、Item、ScrollArea、Resizable、Carousel、AspectRatio、Separator'
  >
    <Accordion type='single' collapsible defaultValue='0'>
      {FAQ.map(({ q, a }, index) => (
        <AccordionItem key={q} value={String(index)}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>

    <Collapsible className='flex flex-col gap-2'>
      <div className='flex items-center justify-between gap-2'>
        <span className='text-sm font-medium'>3 個未讀的通知</span>
        <CollapsibleTrigger asChild>
          <Button variant='ghost' size='icon-sm' aria-label='展開'>
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className='rounded-md border px-3 py-2 text-sm'>部署完成</div>
      <CollapsibleContent className='flex flex-col gap-2'>
        <div className='rounded-md border px-3 py-2 text-sm'>新成員加入</div>
        <div className='rounded-md border px-3 py-2 text-sm'>帳單已寄出</div>
      </CollapsibleContent>
    </Collapsible>

    <ItemGroup className='gap-2'>
      <Item variant='outline'>
        <ItemMedia variant='icon'>
          <ShieldCheckIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>兩步驟驗證</ItemTitle>
          <ItemDescription>登入時需要輸入驗證碼。</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size='sm' variant='outline'>
            設定
          </Button>
        </ItemActions>
      </Item>
      <Item variant='muted' size='sm'>
        <ItemMedia variant='icon'>
          <BellIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>通知已開啟</ItemTitle>
        </ItemContent>
      </Item>
    </ItemGroup>

    <div className='grid gap-4 sm:grid-cols-2'>
      <ScrollArea className='h-40 rounded-md border'>
        <div className='flex flex-col p-3'>
          {TAGS.map((tag, index) => (
            <div key={tag} className='flex flex-col gap-2 text-sm'>
              {index > 0 && <Separator className='my-2' />}
              {tag}
            </div>
          ))}
        </div>
      </ScrollArea>
      <ResizablePanelGroup orientation='horizontal' className='min-h-40 rounded-md border'>
        <ResizablePanel defaultSize='40'>
          <div className='flex h-full items-center justify-center p-4 text-sm'>側欄</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize='60'>
          <div className='bg-muted flex h-full items-center justify-center p-4 text-sm'>內容</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>

    <div className='px-12'>
      <Carousel opts={{ loop: true }}>
        <CarouselContent>
          {[1, 2, 3, 4, 5].map((index) => (
            <CarouselItem key={index} className='basis-1/2'>
              <Card className='py-0'>
                <CardContent className='p-0'>
                  <AspectRatio
                    ratio={4 / 3}
                    className='bg-muted flex items-center justify-center rounded-xl'
                  >
                    <span className='text-2xl font-semibold'>{index}</span>
                  </AspectRatio>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  </Section>
));
export default Layout;
