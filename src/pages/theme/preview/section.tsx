import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

type TProps = { title: string; description?: string; className?: string; children: ReactNode };

/** 預覽裡的一塊展示區 */
const Section = ({ title, description, className, children }: TProps) => (
  <Card className='gap-4'>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent className={cn('flex flex-col gap-4', className)}>{children}</CardContent>
  </Card>
);
export default Section;
