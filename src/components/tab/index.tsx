import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IReactProps } from '@/settings/type';
import { Children, isValidElement, ReactElement } from 'react';
import Panel, { TPanelProps } from './panel';

const Tab = ({ children }: IReactProps) => {
  const panels = Children.toArray(children).filter(isValidElement) as ReactElement<TPanelProps>[];
  const defaultValue =
    panels.find((panel) => panel.props.defaultChecked)?.props.label ?? panels[0]?.props.label;

  return (
    <Tabs defaultValue={defaultValue}>
      <TabsList>
        {panels.map(({ props: { label, id } }) => (
          <TabsTrigger key={label} id={id} value={label} className='text-nowrap'>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels.map(({ props: { label, children: body } }) => (
        // forceMount：面板內容永遠渲染，切換分頁不卸載（與舊版相同）
        <TabsContent
          key={label}
          value={label}
          forceMount
          className='bg-card rounded-lg border p-6 data-[state=inactive]:hidden'
        >
          {body}
        </TabsContent>
      ))}
    </Tabs>
  );
};

Tab.Panel = Panel;

export default Tab;
