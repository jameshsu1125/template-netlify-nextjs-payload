import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Spinner } from '@/components/ui/spinner';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ChevronDownIcon,
  ItalicIcon,
  PlusIcon,
  UnderlineIcon,
} from 'lucide-react';
import { memo } from 'react';
import Section from './section';

const PEOPLE = ['JH', 'AL', 'MK'];

/** 按鈕、標籤、頭像等操作類元件（不收 props，改參數時不必重新渲染） */
const Actions = memo(() => (
  <Section
    title='按鈕與標籤'
    description='Button、ButtonGroup、Toggle、Badge、Kbd、Avatar、Spinner'
  >
    <div className='flex flex-wrap gap-2'>
      <Button>Primary</Button>
      <Button variant='secondary'>Secondary</Button>
      <Button variant='outline'>Outline</Button>
      <Button variant='ghost'>Ghost</Button>
      <Button variant='destructive'>Delete</Button>
      <Button variant='link'>Link</Button>
    </div>
    <div className='flex flex-wrap items-center gap-2'>
      <Button size='sm'>Small</Button>
      <Button size='lg'>Large</Button>
      <Button size='icon' aria-label='新增'>
        <PlusIcon />
      </Button>
      <Button disabled>
        <Spinner data-icon='inline-start' />
        處理中
      </Button>
      <ButtonGroup>
        <Button variant='outline'>合併</Button>
        <Button variant='outline' size='icon' aria-label='更多'>
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
    </div>
    <div className='flex flex-wrap items-center gap-2'>
      <ToggleGroup type='multiple' variant='outline' defaultValue={['bold']}>
        <ToggleGroupItem value='bold' aria-label='粗體'>
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value='italic' aria-label='斜體'>
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value='underline' aria-label='底線'>
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type='single' defaultValue='left'>
        <ToggleGroupItem value='left' aria-label='靠左'>
          <AlignLeftIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value='center' aria-label='置中'>
          <AlignCenterIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value='right' aria-label='靠右'>
          <AlignRightIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <Toggle defaultPressed aria-label='已按下的 Toggle'>
        Toggle
      </Toggle>
    </div>
    <div className='flex flex-wrap items-center gap-2'>
      <Badge>Default</Badge>
      <Badge variant='secondary'>Secondary</Badge>
      <Badge variant='outline'>Outline</Badge>
      <Badge variant='destructive'>Destructive</Badge>
      <Badge variant='success'>Success</Badge>
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
    <div className='flex flex-wrap items-center gap-4'>
      <AvatarGroup>
        {PEOPLE.map((name) => (
          <Avatar key={name}>
            <AvatarFallback>{name}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
      <Spinner />
    </div>
  </Section>
));
export default Actions;
