import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { SearchIcon } from 'lucide-react';
import { memo, useState } from 'react';
import { useScope } from './scope';
import Section from './section';

const PLANS = [
  { value: 'free', label: '免費版' },
  { value: 'pro', label: '專業版' },
  { value: 'team', label: '團隊版' },
];

/** Select 的選單會 portal 到 body，要套預覽的變數（拆出來，改參數時只有它重新渲染） */
const PlanSelect = () => (
  <Select defaultValue='pro'>
    <SelectTrigger id='preview-plan' className='w-full'>
      <SelectValue />
    </SelectTrigger>
    <SelectContent {...useScope()}>
      {PLANS.map(({ value, label }) => (
        <SelectItem key={value} value={value}>
          {label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

const DatePicker = () => {
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  return (
    <Calendar mode='single' selected={date} onSelect={setDate} className='rounded-lg border' />
  );
};

/** 表單類元件 */
const Forms = memo(() => (
  <Section
    title='表單'
    description='Field、Input、InputGroup、Textarea、Select、NativeSelect、Checkbox、RadioGroup、Switch、Slider、InputOTP、Calendar'
  >
    <FieldGroup>
      <div className='grid gap-4 sm:grid-cols-2'>
        <Field>
          <FieldLabel htmlFor='preview-email'>Email</FieldLabel>
          <Input id='preview-email' type='email' placeholder='name@example.com' />
          <FieldDescription>我們不會公開你的 email。</FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor='preview-name'>名稱</FieldLabel>
          <Input id='preview-name' aria-invalid defaultValue='?' />
          <FieldDescription>名稱至少 2 個字。</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor='preview-search'>搜尋</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput id='preview-search' placeholder='關鍵字…' />
            <InputGroupAddon align='inline-end'>
              <InputGroupButton>搜尋</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel htmlFor='preview-plan'>方案（Select）</FieldLabel>
          <PlanSelect />
        </Field>
        <Field>
          <FieldLabel htmlFor='preview-city'>城市（NativeSelect）</FieldLabel>
          <NativeSelect id='preview-city' defaultValue='tpe'>
            <NativeSelectOption value='tpe'>台北</NativeSelectOption>
            <NativeSelectOption value='txg'>台中</NativeSelectOption>
            <NativeSelectOption value='khh'>高雄</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor='preview-volume'>音量</FieldLabel>
          <Slider id='preview-volume' defaultValue={[60]} max={100} step={1} className='py-2' />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor='preview-bio'>自我介紹</FieldLabel>
        <Textarea id='preview-bio' placeholder='寫點什麼…' />
      </Field>
      <div className='grid gap-4 sm:grid-cols-2'>
        <FieldSet>
          <FieldLegend variant='label'>付款週期</FieldLegend>
          <RadioGroup defaultValue='monthly'>
            <Field orientation='horizontal'>
              <RadioGroupItem value='monthly' id='preview-monthly' />
              <FieldLabel htmlFor='preview-monthly'>每月</FieldLabel>
            </Field>
            <Field orientation='horizontal'>
              <RadioGroupItem value='yearly' id='preview-yearly' />
              <FieldLabel htmlFor='preview-yearly'>每年（省 20%）</FieldLabel>
            </Field>
          </RadioGroup>
        </FieldSet>
        <FieldSet>
          <FieldLegend variant='label'>通知</FieldLegend>
          <FieldGroup className='gap-3'>
            <Field orientation='horizontal'>
              <Checkbox id='preview-terms' defaultChecked />
              <FieldLabel htmlFor='preview-terms'>我同意服務條款</FieldLabel>
            </Field>
            <Field orientation='horizontal'>
              <Switch id='preview-notify' defaultChecked />
              <FieldContent>
                <FieldLabel htmlFor='preview-notify'>Email 通知</FieldLabel>
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>
      </div>
      <div className='flex flex-wrap items-start gap-6'>
        <Field className='w-auto'>
          <FieldLabel htmlFor='preview-otp'>驗證碼</FieldLabel>
          <InputOTP id='preview-otp' maxLength={6}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </Field>
        <DatePicker />
      </div>
    </FieldGroup>
  </Section>
));
export default Forms;
