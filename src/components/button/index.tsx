import { Button as UIButton } from '@/components/ui/button';
import { IReactProps } from '@/settings/type';
import { ReadyOnly } from '@/settings/type-unity';
import { twMerge } from 'tailwind-merge';

type TRegularProps = ReadyOnly<{
  onClick?: () => void;
  className?: string;
}>;

// 薄包裝：沿用舊 API（onClick 不帶 event），樣式來自 shadcn Button
const Button = ({ children, className = '', onClick }: IReactProps & TRegularProps) => {
  return (
    <UIButton className={twMerge(className)} onClick={() => onClick?.()}>
      {children}
    </UIButton>
  );
};

export default Button;
