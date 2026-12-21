import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PastEvents } from '@/components/content/past-events';
import { Container } from '@/components/layout/container';
import { buildMetadata } from '@/lib/seo';

type TProps = { params: Promise<{ page: string }> };

export const revalidate = 3600;
// 建置時不產生，第一次有人瀏覽時才產生並快取
export const generateStaticParams = () => [];

// 第 1 頁是 /events；其他不是正整數的頁碼一律 404
const parsePage = (value: string) =>
  /^[1-9]\d{0,5}$/.test(value) && value !== '1' ? Number(value) : notFound();

export const generateMetadata = async ({ params }: TProps): Promise<Metadata> => {
  const page = parsePage((await params).page);
  return buildMetadata({
    title: `歷史活動（第 ${page} 頁）`,
    description: `歷史活動列表第 ${page} 頁`,
    path: `/events/page/${page}`,
  });
};

const PastEventsPage = async ({ params }: TProps) => (
  <Container className='flex flex-col gap-12'>
    <h1 className='text-3xl font-semibold sm:text-4xl'>活動</h1>
    <PastEvents page={parsePage((await params).page)} />
  </Container>
);

export default PastEventsPage;
