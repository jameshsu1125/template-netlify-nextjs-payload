import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from '@/components/ui/menubar';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarIcon, SettingsIcon, SmileIcon, UserIcon } from 'lucide-react';
import { memo } from 'react';
import { useScope } from './scope';
import Section from './section';

const noop = (event: { preventDefault: () => void }) => event.preventDefault();

/** Menubar 的選單會 portal 到 body，要套預覽的變數 */
const AppMenubar = () => {
  const scope = useScope();
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>檔案</MenubarTrigger>
        <MenubarContent {...scope}>
          <MenubarItem>
            新增分頁 <MenubarShortcut>⌘T</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            新增視窗 <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant='destructive'>關閉</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>檢視</MenubarTrigger>
        <MenubarContent {...scope}>
          <MenubarCheckboxItem checked>顯示書籤列</MenubarCheckboxItem>
          <MenubarCheckboxItem>顯示完整網址</MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};

/** 導覽類元件 */
const Navigation = memo(() => (
  <Section title='導覽' description='Breadcrumb、Tabs、NavigationMenu、Menubar、Command'>
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href='#' onClick={noop}>
            首頁
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href='#' onClick={noop}>
            設定
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>主題</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>

    <Tabs defaultValue='account'>
      <TabsList>
        <TabsTrigger value='account'>帳號</TabsTrigger>
        <TabsTrigger value='password'>密碼</TabsTrigger>
        <TabsTrigger value='billing' disabled>
          帳單
        </TabsTrigger>
      </TabsList>
      <TabsContent value='account' className='text-muted-foreground text-sm'>
        修改你的帳號資料。
      </TabsContent>
      <TabsContent value='password' className='text-muted-foreground text-sm'>
        修改你的密碼。
      </TabsContent>
    </Tabs>

    <div className='flex flex-wrap items-start gap-4'>
      <NavigationMenu viewport={false}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>產品</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className='grid w-56 gap-1'>
                {['分析', '自動化', '報表'].map((label) => (
                  <li key={label}>
                    <NavigationMenuLink href='#' onClick={noop}>
                      {label}
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href='#' onClick={noop}>
              價格
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <AppMenubar />
    </div>

    <Command className='rounded-lg border'>
      <CommandInput placeholder='輸入指令或搜尋…' />
      <CommandList>
        <CommandEmpty>找不到結果。</CommandEmpty>
        <CommandGroup heading='建議'>
          <CommandItem>
            <CalendarIcon />
            行事曆
          </CommandItem>
          <CommandItem>
            <SmileIcon />
            表情符號
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='設定'>
          <CommandItem>
            <UserIcon />
            個人資料
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <SettingsIcon />
            偏好設定
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  </Section>
));
export default Navigation;
