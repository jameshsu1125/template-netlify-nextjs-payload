import type { Metadata } from 'next';
import { Images } from '@/components/content/files';
import { RichText } from '@/components/content/rich-text';
import { Container } from '@/components/layout/container';
import { getContentPath } from '@/lib/content';
import { loadContent } from '@/lib/page-content';
import { buildMetadata, getDescription } from '@/lib/seo';

type TProps = { params: Promise<{ slug: string }> };

export const revalidate = 86400;
// 建置時不產生，第一次有人瀏覽時才產生並快取；少了它，每次瀏覽都會重新查資料庫
export const generateStaticParams = () => [];

export const generateMetadata = async ({ params }: TProps): Promise<Metadata> => {
  const { title, slug, content, images } = await loadContent('pages', (await params).slug);
  return buildMetadata({
    title,
    description: getDescription(content),
    path: getContentPath('pages', slug),
    image: images?.[0],
    type: 'article',
  });
};

const ContentPage = async ({ params }: TProps) => {
  const page = await loadContent('pages', (await params).slug);
  return (
    <Container narrow className='flex flex-col gap-8'>
      <h1 className='text-3xl font-semibold text-balance sm:text-4xl'>{page.title}</h1>
      <Images files={page.images ?? []} />
      <RichText data={page.content} />
    </Container>
  );
};

export default ContentPage;
