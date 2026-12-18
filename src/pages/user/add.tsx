import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useIsMobile } from '@/hooks/use-mobile';
import useInsert from '@/hooks/useInsert';
import useSelect from '@/hooks/useSelect';
import { memo, useContext, useEffect, useRef } from 'react';
import { SETTING, TType } from '../../../setting';
import { Context } from '@/settings/constant';
import { ActionType, AlertType } from '@/settings/type';

// 窄螢幕垂直排列、寬螢幕水平排列（取代 daisyUI 的 join-vertical md:join-horizontal）
const Fields = () => (
  <>
    <Input name='userName' className='w-full md:w-auto' placeholder='使用者姓名' />
    <Input name='email' className='w-full md:w-auto' placeholder='email' />
    <Select name='type'>
      <SelectTrigger className='w-full md:w-36'>
        <SelectValue placeholder='權限' />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value='admin'>管理員</SelectItem>
        <SelectItem value='inHouse'>內部使用者</SelectItem>
        <SelectItem value='user'>一般使用者</SelectItem>
      </SelectContent>
    </Select>
    <Button type='submit' variant='outline' className='w-full md:w-auto'>
      add user
    </Button>
  </>
);

const Add = memo(({ update }: { update: React.Dispatch<React.SetStateAction<number>> }) => {
  const [, setContext] = useContext(Context);
  const isMobile = useIsMobile();
  const [respond, addUser] = useInsert();
  const [users, getUsers] = useSelect();
  const dataRef = useRef<Omit<TType<'user'>, 'timestamp'> | null>(null);

  const onSubmit = (event: any) => {
    event.preventDefault();
    const formData = [...new FormData(event.target)];

    const data = Object.fromEntries(formData) as unknown as Omit<TType<'user'>, 'timestamp'>;
    // Radix Select 未選時會送出空字串
    if (formData.length < 3 || !data.type) return;
    dataRef.current = data;
    getUsers({ collection: SETTING.mongodb[0].collection });
  };

  useEffect(() => {
    if (users) {
      if (dataRef.current) {
        const currentUser = users.data as TType<'user'>[];

        const hasDataAlready =
          currentUser.filter((user) => user.email === dataRef.current?.email).length !== 0;
        if (hasDataAlready) {
          setContext({
            type: ActionType.Alert,
            state: { enabled: true, body: 'email already exist', type: AlertType.Error },
          });
        } else {
          addUser({ collection: SETTING.mongodb[0].collection, data: dataRef.current });
          dataRef.current = null;
        }
      }
    }
  }, [respond, users]);

  useEffect(() => {
    if (respond?.res) {
      update((S) => S + 1);
    }
  }, [respond]);

  return (
    <form className='h-auto w-full md:w-auto' onSubmit={onSubmit}>
      <ButtonGroup orientation={isMobile ? 'vertical' : 'horizontal'} className='w-full md:w-auto'>
        <Fields />
      </ButtonGroup>
    </form>
  );
});
export default Add;
