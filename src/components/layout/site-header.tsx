import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SITE } from '@/settings/site';
import { Container } from './container';

export const SiteHeader = () => (
  <header className='border-b'>
    {/* 連結放不下時自動換行，手機不需要另外的選單 */}
    <Container className='flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3'>
      <Link href='/' className='text-lg font-semibold'>
        {SITE.title}
      </Link>
      {SITE.nav.length > 0 && (
        <nav aria-label='主選單'>
          <ul className='-mx-3 flex flex-wrap'>
            {SITE.nav.map(({ label, href }) => (
              <li key={href}>
                <Button asChild variant='ghost'>
                  <Link href={href}>{label}</Link>
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Container>
  </header>
);
