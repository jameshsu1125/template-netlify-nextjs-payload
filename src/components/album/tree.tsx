import useSearch from '@/hooks/useSearch';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { memo, useContext } from 'react';
import { FaChevronDown, FaChevronRight, FaFolder, FaFolderOpen } from 'react-icons/fa6';
import { twMerge } from 'tailwind-merge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { AlbumContext, folderNames, joinPath } from './config';

const Node = memo(
  ({ path, name, onExpand }: { path: string; name: string; onExpand: (path: string) => void }) => {
    const [context, setContext] = useContext(Context);
    const [state, setState] = useContext(AlbumContext);
    const current = context[ActionType.Album].folder;
    const isOpen = state.expanded.includes(path);
    const children = state.tree[path];

    const toggle = () => {
      setState((S) => ({
        ...S,
        expanded: isOpen ? S.expanded.filter((p) => p !== path) : [...S.expanded, path],
      }));
      if (!isOpen && !children) onExpand(path);
    };

    return (
      <li>
        <div
          className={twMerge(
            'hover:bg-accent hover:text-accent-foreground flex cursor-pointer items-center gap-1.5 rounded-md py-1 pr-2 pl-1 text-sm',
            current === path
              ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
              : '',
          )}
          onClick={() => setContext({ type: ActionType.Album, state: { folder: path } })}
        >
          <Button
            variant='ghost'
            size='icon-xs'
            className='hover:bg-transparent hover:text-current'
            aria-label={isOpen ? '收合' : '展開'}
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
          >
            {isOpen ? <FaChevronDown /> : <FaChevronRight />}
          </Button>
          {current === path ? <FaFolderOpen /> : <FaFolder />}
          <span className='truncate'>{name}</span>
        </div>
        {isOpen && (
          <ul className='border-border ml-3.5 border-l pl-1.5'>
            {!children && (
              <li className='text-muted-foreground px-2 py-1'>
                <Spinner className='size-3' />
              </li>
            )}
            {children?.length === 0 && (
              <li className='text-muted-foreground px-2 py-1 text-xs'>沒有子資料夾</li>
            )}
            {children?.map((child) => (
              <Node key={child} path={joinPath(path, child)} name={child} onExpand={onExpand} />
            ))}
          </ul>
        )}
      </li>
    );
  },
);

/** folder tree, each level is fetched the first time it is expanded */
const Tree = memo(() => {
  const [, setState] = useContext(AlbumContext);
  const [, fetch] = useSearch({ auto: false, silent: true });

  const onExpand = async (path: string) => {
    const respond = await fetch({ folder: path });
    const names = respond?.res ? folderNames(respond.data) : [];
    setState((S) => ({ ...S, tree: { ...S.tree, [path]: names } }));
  };

  return (
    <ul className='flex w-full flex-col gap-0.5 p-2'>
      <li className='text-muted-foreground px-2 py-1.5 text-xs font-medium'>資料夾</li>
      <Node path='*' name='相簿' onExpand={onExpand} />
    </ul>
  );
});
export default Tree;
