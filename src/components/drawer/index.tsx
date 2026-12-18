import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar';
import { IReactProps } from '@/settings/type';
import { memo, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import MainBar from './mainBar';
import NavBar, { NavBarMobile } from './navBar';
import UserBar from './userBar';

// 換頁時關閉手機版側邊欄（取代舊版 my-drawer-2 checkbox 的 click()）
const CloseOnNavigate = () => {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const ref = useRef(pathname);

  useEffect(() => {
    if (ref.current !== pathname) {
      ref.current = pathname;
      setOpenMobile(false);
    }
  }, [pathname]);

  return null;
};

const Drawer = memo(({ children }: IReactProps) => {
  return (
    <SidebarProvider>
      <CloseOnNavigate />
      <Sidebar>
        <SidebarHeader className='p-0'>
          <NavBar />
        </SidebarHeader>
        <SidebarContent>
          <MainBar />
        </SidebarContent>
        <SidebarFooter>
          <UserBar />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className='min-w-0'>
        <div className='w-full lg:hidden'>
          <NavBarMobile />
        </div>
        <div className='min-h-full w-full p-5'>{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
});
export default Drawer;
