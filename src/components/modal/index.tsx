import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { memo, useContext } from 'react';

const Modal = memo(() => {
  const [context, setContext] = useContext(Context);
  const { title, body, label, onClose } = context[ActionType.Modal];
  const labels = typeof label === 'string' ? [label] : label;

  const close = () => setContext({ type: ActionType.Modal, state: { enabled: false } });

  return (
    // 點背景、右上角 ✕、按 Esc 只關閉，不呼叫 onClose（與舊版行為相同）
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent
        aria-describedby={undefined}
        // 上傳佇列、Alert 等 portal 到 body 的浮動元件，點它們不算「點外面」
        onInteractOutside={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest('[data-keep-modal]')) e.preventDefault();
        }}
        className='flex max-h-10/12 w-11/12 max-w-7xl flex-col sm:max-w-7xl'
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className='min-h-0 flex-1 overflow-y-auto py-4'>{body}</div>
        <DialogFooter>
          {labels.map((l) => (
            <Button
              key={l}
              variant='outline'
              onClick={() => {
                onClose(l);
                close();
              }}
            >
              {l}
            </Button>
          ))}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
export default Modal;
