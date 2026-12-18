import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { memo } from 'react';

type T = {
  body: string;
  onConfirm: () => void;
  onCancel: () => void;
};

const Confirm = memo(({ body, onConfirm, onCancel }: T) => {
  return (
    <Alert className='flex items-center gap-3 rounded-none'>
      <svg
        xmlns='http://www.w3.org/2000/svg'
        fill='none'
        viewBox='0 0 24 24'
        className='stroke-info h-6 w-6 shrink-0'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth='2'
          d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
        ></path>
      </svg>
      <AlertDescription className='flex-1 text-current'>{body}</AlertDescription>
      <div className='flex gap-2'>
        <Button variant='outline' size='sm' onClick={() => onCancel()}>
          Deny
        </Button>
        <Button size='sm' onClick={() => onConfirm()}>
          Accept
        </Button>
      </div>
    </Alert>
  );
});
export default Confirm;
