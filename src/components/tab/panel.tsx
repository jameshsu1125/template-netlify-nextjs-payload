import { IReactProps } from '@/settings/type';

export type TPanelProps = IReactProps & {
  label: string;
  /** 放在分頁按鈕上，可用 document.querySelector('#id').click() 切換 */
  id?: string;
  defaultChecked?: boolean;
};

/** 只用來描述一個分頁，實際渲染由 <Tab> 負責 */
const Panel = ({ children }: TPanelProps) => <>{children}</>;
export default Panel;
