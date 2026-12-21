import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: '找不到頁面' };

const NotFoundPage = () => (
  <Container narrow className='flex flex-col items-start gap-4'>
    <h1 className='text-3xl font-semibold sm:text-4xl'>找不到頁面</h1>
    <p className='text-muted-foreground'>這個網址不存在，或內容已經下架。</p>
    <Button asChild>
      <Link href='/'>回首頁</Link>
    </Button>
  </Container>
);

export default NotFoundPage;
