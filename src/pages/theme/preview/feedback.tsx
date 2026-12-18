import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  FolderOpenIcon,
  InfoIcon,
  XCircleIcon,
} from 'lucide-react';
import { memo } from 'react';
import Section from './section';

/** 提示與狀態類元件 */
const Feedback = memo(() => (
  <Section title='提示與狀態' description='Alert、Progress、Skeleton、Empty'>
    <div className='flex flex-col gap-2'>
      <Alert>
        <InfoIcon />
        <AlertTitle>一般訊息</AlertTitle>
        <AlertDescription>沒有特別顏色的提示。</AlertDescription>
      </Alert>
      <Alert variant='info'>
        <InfoIcon />
        <AlertTitle>有 9 則新訊息</AlertTitle>
      </Alert>
      <Alert variant='success'>
        <CheckCircle2Icon />
        <AlertTitle>驗證完成</AlertTitle>
      </Alert>
      <Alert variant='warning'>
        <AlertTriangleIcon />
        <AlertTitle>請驗證你的 email</AlertTitle>
      </Alert>
      <Alert variant='destructive'>
        <XCircleIcon />
        <AlertTitle>沒有權限</AlertTitle>
        <AlertDescription>請聯絡管理員。</AlertDescription>
      </Alert>
    </div>
    <Progress value={68} aria-label='進度 68%' />
    <div className='flex items-center gap-4'>
      <Skeleton className='size-12 rounded-full' />
      <div className='flex flex-1 flex-col gap-2'>
        <Skeleton className='h-4 w-3/4' />
        <Skeleton className='h-4 w-1/2' />
      </div>
    </div>
    <Empty className='border'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <FolderOpenIcon />
        </EmptyMedia>
        <EmptyTitle>還沒有專案</EmptyTitle>
        <EmptyDescription>建立第一個專案開始使用。</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size='sm'>建立專案</Button>
      </EmptyContent>
    </Empty>
  </Section>
));
export default Feedback;
