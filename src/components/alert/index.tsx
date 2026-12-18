import { Alert as AlertBox, AlertDescription } from '@/components/ui/alert';
import { Context } from '@/settings/constant';
import { ActionType, AlertType } from '@/settings/type';
import { memo, useContext, useEffect, useMemo, useRef } from 'react';
import { error, info, normal, success, warning } from './icon';

const Alert = memo(() => {
  const ref = useRef<NodeJS.Timeout>(null);

  const [context, setContext] = useContext(Context);
  const alert = context[ActionType.Alert];
  const { type, body, time } = alert;

  const icon = useMemo(() => {
    switch (type) {
      case AlertType.Info:
        return info;
      case AlertType.Success:
        return success;
      case AlertType.Error:
        return error;
      case AlertType.Warning:
        return warning;
      default:
        return normal;
    }
  }, [type]);

  useEffect(() => {
    if (ref.current) clearTimeout(ref.current);
    // eslint-disable-next-line local/no-timers
    ref.current = setTimeout(() => {
      setContext({ type: ActionType.Alert, state: { enabled: false } });
    }, time);
  }, [body]);

  return (
    // z-[60]：蓋在 Dialog（z-50）之上
    <div
      data-keep-modal
      className='pointer-events-auto fixed right-1 bottom-1 z-[60] max-w-[calc(100vw-0.5rem)]'
    >
      <AlertBox variant={type} className='shadow-lg'>
        {icon}
        <AlertDescription className='text-current'>{body}</AlertDescription>
      </AlertBox>
    </div>
  );
});
export default Alert;
