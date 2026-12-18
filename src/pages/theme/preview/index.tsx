import { cn } from '@/lib/utils';
import { TThemeParams, themeToStyle } from '@/settings/theme';
import { memo, useMemo } from 'react';
import Actions from './actions';
import Data from './data';
import Feedback from './feedback';
import Forms from './forms';
import Layout from './layout';
import Navigation from './navigation';
import Overlays from './overlays';
import { ScopeContext } from './scope';
import Section from './section';

const TOKENS = [
  { label: 'primary', className: 'bg-primary text-primary-foreground' },
  { label: 'secondary', className: 'bg-secondary text-secondary-foreground' },
  { label: 'tertiary', className: 'bg-tertiary text-tertiary-foreground' },
  { label: 'neutral', className: 'bg-neutral text-neutral-foreground' },
  { label: 'muted', className: 'bg-muted text-muted-foreground' },
  { label: 'accent', className: 'bg-accent text-accent-foreground' },
  { label: 'info', className: 'bg-info text-info-foreground' },
  { label: 'success', className: 'bg-success text-success-foreground' },
  { label: 'warning', className: 'bg-warning text-warning-foreground' },
  { label: 'destructive', className: 'bg-destructive text-white' },
  {
    label: 'chart-1…5',
    className: 'bg-linear-to-r from-chart-1 via-chart-3 to-chart-5 text-white',
  },
];

const Tokens = memo(() => (
  <Section
    title='色彩'
    description='主題變數對應到的 shadcn 語意色'
    className='grid grid-cols-2 gap-2'
  >
    {TOKENS.map(({ label, className }) => (
      <div key={label} className={cn('rounded-md px-3 py-2 text-sm', className)}>
        {label}
      </div>
    ))}
  </Section>
));

/**
 * 元件預覽。變數用 inline style 套在外框上，所以只影響這個區塊，編輯中的值不會動到整個後台；
 * 按「儲存」後才會套用到全站。會 portal 到 body 的元件（Dialog、Select…）透過 ScopeContext 拿同一組變數。
 * 各區塊不收 props：改參數時只有外框與 portal 內容重新渲染，拖色票才不會卡。
 */
const Preview = memo(({ params }: { params: TThemeParams }) => {
  const scope = useMemo(
    () => ({
      style: themeToStyle(params),
      // portal 出去的內容會繼承 body 的文字色，要自己設 text-foreground
      className: cn('text-foreground', params.scheme),
    }),
    [params],
  );

  return (
    <ScopeContext.Provider value={scope}>
      <div
        className={cn(
          'bg-background text-foreground grid gap-4 rounded-xl border p-4 2xl:grid-cols-2',
          scope.className,
        )}
        style={scope.style}
      >
        <div className='flex min-w-0 flex-col gap-4'>
          <Actions />
          <Forms />
          <Feedback />
          <Tokens />
        </div>
        <div className='flex min-w-0 flex-col gap-4'>
          <Overlays />
          <Data />
          <Navigation />
          <Layout />
        </div>
      </div>
    </ScopeContext.Provider>
  );
});
export default Preview;
