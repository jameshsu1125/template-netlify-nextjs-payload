import { SITE } from '@/settings/site';
import { Container } from './container';

export const SiteFooter = () => (
  <footer className='text-muted-foreground border-t text-sm'>
    <Container className='py-8'>© {SITE.title}</Container>
  </footer>
);
