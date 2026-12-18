import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import useSelect from '@/hooks/useSelect';
import { Context } from '@/settings/constant';
import { UserType } from '@/settings/type';
import { memo, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SETTING, TType } from '../../../setting';
import Add from './add';
import './index.less';
import Delete from './delete';

const User = memo(() => {
  const [context] = useContext(Context);
  const { user } = context;

  const navigate = useNavigate();
  const [users, getUsers] = useSelect();
  const [forceUpdate, update] = useState(0);

  const currentUsers = users?.data as Extract<TType, { type: string }>[];

  useEffect(() => {
    if (user.type !== UserType.Admin) navigate('/home');
    else getUsers({ collection: SETTING.mongodb[0].collection });
  }, [user.type, forceUpdate]);

  return (
    <div className='User flex w-full flex-col items-center justify-between p-5'>
      <div className='h-full w-full max-w-[625px] flex-1'>
        <div className='overflow-y-scroll rounded-xl border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>使用者</TableHead>
                <TableHead>權限</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentUsers?.map((data, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className='flex items-center gap-3'>
                      <div>
                        <div className='font-bold'>{data.userName}</div>
                        <div className='text-muted-foreground text-sm'>{data.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{data.type}</TableCell>
                  <TableCell className='text-right'>
                    <Delete
                      data={data as Extract<TType, { type: string }> & { _id: string }}
                      update={update}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableHead>使用者</TableHead>
                <TableHead>權限</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </div>
      <Add update={update} />
    </div>
  );
});
export default User;
