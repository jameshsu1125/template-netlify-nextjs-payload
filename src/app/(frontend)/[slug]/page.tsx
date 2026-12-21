import type { Metadata } from 'next';
import { Images } from '@/components/content/files';
import { RichText } from '@/components/content/rich-text';
import { Container } from '@/components/layout/container';
import { loadContent } from '@/lib/page-content';

type TProps = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: TProps): Promise<Metadata> => ({
  title: (await loadContent('pages', (await params).slug)).title,
});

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
