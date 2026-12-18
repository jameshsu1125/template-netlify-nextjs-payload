import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  TTheme,
  getDefaultTheme,
  isBuiltinTheme,
  setStoredTheme,
  usePersonalTheme,
  useThemeList,
} from '@/settings/theme';
import { GlobeIcon, LayoutDashboardIcon, PaletteIcon } from 'lucide-react';
import { memo } from 'react';
import { BsLayoutSidebarInset } from 'react-icons/bs';
import { Link } from 'react-router-dom';

// 色票：在元素上套 data-theme，就會讀到該主題自己的變數
const Swatch = ({ name }: { name: string }) => (
  <span
    data-theme={name}
    className='bg-background flex shrink-0 items-center gap-0.5 rounded-sm border p-1'
  >
    <span className='bg-primary size-2 rounded-full' />
    <span className='bg-secondary size-2 rounded-full' />
    <span className='bg-foreground size-2 rounded-full' />
  </span>
);

const ThemeItems = ({ themes }: { themes: TTheme[] }) =>
  themes.map(({ name }) => (
    <DropdownMenuRadioItem key={name} value={name}>
      <Swatch name={name} />
      {name}
    </DropdownMenuRadioItem>
  ));

const SHADCN_NAMES = ['shadcn', 'shadcn-dark'];

// 選單裡「跟隨預設」的值（沒自選過）；實際主題由 VITE_DEFAULT_THEME 決定
const FOLLOW_SITE = '__site__';

const NavBar = memo(() => {
  // '' = 跟隨預設；主題由 setStoredTheme 套用，這裡只管選單
  const personal = usePersonalTheme();
  const themes = useThemeList();
  const defaultTheme = getDefaultTheme();
  const theme = personal || defaultTheme;
  const custom = themes.filter((t) => !isBuiltinTheme(t.name));
  const daisy = themes.filter((t) => isBuiltinTheme(t.name) && !SHADCN_NAMES.includes(t.name));

  const onChange = (value: string) => {
    const name = value === FOLLOW_SITE ? '' : value;
    setStoredTheme(name);
  };

  return (
    <div className='flex items-center gap-2 border-b p-2'>
      {/* 比照 shadcn dashboard-01 的 SidebarHeader：小圖示 + text-base 粗體標題 */}
      <SidebarMenu className='min-w-0 flex-1'>
        <SidebarMenuItem>
          <SidebarMenuButton asChild className='data-[slot=sidebar-menu-button]:p-1.5!'>
            <Link to='/'>
              <LayoutDashboardIcon className='size-5!' />
              <span className='truncate text-base font-semibold'>{import.meta.env.VITE_TITLE}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' aria-label='切換主題'>
                <PaletteIcon />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>
            主題：{theme}
            {!personal && '（預設）'}
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent align='end' className='w-56'>
          <DropdownMenuRadioGroup value={personal || FOLLOW_SITE} onValueChange={onChange}>
            <DropdownMenuRadioItem value={FOLLOW_SITE}>
              <GlobeIcon />
              跟隨預設
              <span className='text-muted-foreground ml-auto truncate text-xs'>{defaultTheme}</span>
            </DropdownMenuRadioItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>shadcn</DropdownMenuLabel>
            <ThemeItems themes={themes.filter((t) => SHADCN_NAMES.includes(t.name))} />
            {custom.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>自訂</DropdownMenuLabel>
                <ThemeItems themes={custom} />
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>daisyUI 淺色</DropdownMenuLabel>
            <ThemeItems themes={daisy.filter((t) => t.scheme === 'light')} />
            <DropdownMenuSeparator />
            <DropdownMenuLabel>daisyUI 深色</DropdownMenuLabel>
            <ThemeItems themes={daisy.filter((t) => t.scheme === 'dark')} />
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
});

export default NavBar;

export const NavBarMobile = memo(() => {
  const { toggleSidebar } = useSidebar();
  return (
    <div className='bg-muted flex min-h-16 items-center gap-2 px-2 shadow-sm'>
      <Button
        variant='ghost'
        size='icon-lg'
        className='text-xl'
        aria-label='開啟側邊欄'
        onClick={toggleSidebar}
      >
        <BsLayoutSidebarInset />
      </Button>
      <span className='truncate text-base font-semibold'>{import.meta.env.VITE_TITLE}</span>
    </div>
  );
});
