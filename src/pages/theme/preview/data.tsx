import { Badge } from '@/components/ui/badge';
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { memo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import Section from './section';

const ORDERS = [
  { name: 'Charlie Chapman', status: '已出貨', variant: 'default', amount: '$250' },
  { name: 'Howard Hudson', status: '失敗', variant: 'destructive-soft', amount: '$90' },
  { name: 'Fiona Fisher', status: '處理中', variant: 'secondary', amount: '$1,240' },
  { name: 'Nick Nelson', status: '完成', variant: 'success', amount: '$64' },
] as const;

const SALES = [
  { month: '1月', online: 186, store: 80, other: 40 },
  { month: '2月', online: 305, store: 200, other: 60 },
  { month: '3月', online: 237, store: 120, other: 90 },
  { month: '4月', online: 173, store: 190, other: 70 },
  { month: '5月', online: 209, store: 130, other: 110 },
  { month: '6月', online: 264, store: 140, other: 80 },
];

// 顏色讀主題的 --chart-1…（themeMap.js：primary、secondary、accent、info、warning）
const CHART_CONFIG = {
  online: { label: '線上', color: 'var(--chart-1)' },
  store: { label: '門市', color: 'var(--chart-2)' },
  other: { label: '其他', color: 'var(--chart-3)' },
} satisfies ChartConfig;

/** 資料呈現類元件 */
const Data = memo(() => (
  <Section title='資料' description='Table、Pagination、Chart'>
    <ChartContainer config={CHART_CONFIG} className='aspect-auto h-56 w-full'>
      <BarChart data={SALES} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey='online' fill='var(--color-online)' radius={4} />
        <Bar dataKey='store' fill='var(--color-store)' radius={4} />
        <Bar dataKey='other' fill='var(--color-other)' radius={4} />
      </BarChart>
    </ChartContainer>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>客戶</TableHead>
          <TableHead>狀態</TableHead>
          <TableHead className='text-right'>金額</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ORDERS.map(({ name, status, variant, amount }) => (
          <TableRow key={name}>
            <TableCell>{name}</TableCell>
            <TableCell>
              <Badge variant={variant}>{status}</Badge>
            </TableCell>
            <TableCell className='text-right'>{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href='#' onClick={(event) => event.preventDefault()} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#' onClick={(event) => event.preventDefault()}>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#' isActive onClick={(event) => event.preventDefault()}>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href='#' onClick={(event) => event.preventDefault()} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </Section>
));
export default Data;
