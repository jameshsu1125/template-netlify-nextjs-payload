import {
  Breadcrumb as BreadcrumbRoot,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { Fragment, memo, useContext } from 'react';
import { FaFolder } from 'react-icons/fa6';

const Breadcrumb = memo(() => {
  const [context, setContext] = useContext(Context);
  const folder = context[ActionType.Album].folder;
  const parts = folder === '*' || folder === '' ? [] : folder.split('/');
  const go = (target: string) => setContext({ type: ActionType.Album, state: { folder: target } });

  return (
    <BreadcrumbRoot className='min-w-0 flex-1'>
      <BreadcrumbList className='flex-nowrap overflow-x-auto'>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <button type='button' className='flex items-center gap-1.5' onClick={() => go('*')}>
              <FaFolder />
              相簿
            </button>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {parts.map((name, index) => {
          const path = parts.slice(0, index + 1).join('/');
          return (
            <Fragment key={path}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {index === parts.length - 1 ? (
                  <BreadcrumbPage className='font-bold'>{name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <button type='button' onClick={() => go(path)}>
                      {name}
                    </button>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </BreadcrumbRoot>
  );
});
export default Breadcrumb;
