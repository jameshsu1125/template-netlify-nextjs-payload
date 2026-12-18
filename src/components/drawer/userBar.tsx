import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Context } from '@/settings/constant';
import { TUserState, UserType } from '@/settings/type';
import { useAuth0 } from '@auth0/auth0-react';
import { EllipsisVertical, LogOut } from 'lucide-react';
import { memo, useContext } from 'react';

const UserTypeName = {
  [UserType.Admin]: '管理員',
  [UserType.InHouse]: '內部人員',
  [UserType.User]: '使用者',
  [UserType.Guest]: '訪客',
};

// 頭像 + 名稱 + 權限 + email，觸發按鈕與選單標頭共用
const UserSummary = ({ user }: { user: TUserState }) => (
  <>
    <Avatar className='size-8 rounded-lg'>
      <AvatarImage src={user.picture} alt={user.name} />
      <AvatarFallback className='rounded-lg'>{user.name?.slice(0, 1)}</AvatarFallback>
    </Avatar>
    <div className='grid flex-1 text-left text-sm leading-tight'>
      <div className='flex min-w-0 items-center gap-1.5'>
        <span className='truncate font-medium'>{user.name}</span>
        <Badge size='sm' variant={user.type === UserType.Admin ? 'default' : 'secondary'}>
          {UserTypeName[user.type]}
        </Badge>
      </div>
      <span className='text-muted-foreground truncate text-xs'>{user.email}</span>
    </div>
  </>
);

// 版型比照 shadcn dashboard-01 的 NavUser
const UserBar = memo(() => {
  const [context] = useContext(Context);
  const { user } = context;
  const { logout } = useAuth0();
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            >
              <UserSummary user={user} />
              <EllipsisVertical className='ml-auto' />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
            side={isMobile ? 'bottom' : 'right'}
            align='end'
            sideOffset={4}
          >
            <DropdownMenuLabel className='p-0 font-normal'>
              <div className='flex items-center gap-2 px-1 py-1.5'>
                <UserSummary user={user} />
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => logout()}>
                <LogOut />
                登出
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
});
export default UserBar;
