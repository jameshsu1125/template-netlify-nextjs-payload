import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import useRemove from '@/hooks/useRemove';
import useRemoveMany from '@/hooks/useRemoveMany';
import { Context } from '@/settings/constant';
import { ActionType, AlertType } from '@/settings/type';
import { memo, useContext, useEffect, useRef } from 'react';
import { IRespond } from '../../../setting';
import { AlbumContext, dropTree, removeKey, TConfirm } from './config';

/** delete confirmation for one image, several images or a folder */
const AlbumConfirm = memo(() => {
  const [context, setContext] = useContext(Context);
  const [state, setState] = useContext(AlbumContext);
  const folder = context[ActionType.Album].folder;
  const [removeRespond, remove] = useRemove();
  const [manyRespond, removeMany] = useRemoveMany();
  const target = useRef<TConfirm>(null);

  const onDone = (respond?: IRespond) => {
    const done = target.current;
    if (!respond || !done) return;
    target.current = null;
    setContext({
      type: ActionType.Alert,
      state: {
        enabled: true,
        type: respond.res ? AlertType.Success : AlertType.Error,
        body: respond.msg,
      },
    });
    setState((S) => {
      // folders are only deleted from their parent, so refreshing the current level is enough
      const tree = dropTree(S.tree, folder);
      if (!respond.res) return { ...S, confirm: null, reload: S.reload + 1 };
      const detailGone = S.detail && done.public_id.includes(S.detail.public_id);
      const detailKeyGone = S.detail && done.public_id.includes(removeKey(S.detail));
      return {
        ...S,
        tree,
        confirm: null,
        selected: S.selected.filter((k) => !done.public_id.includes(k)),
        detail: detailGone || detailKeyGone ? null : S.detail,
        reload: S.reload + 1,
      };
    });
  };

  useEffect(() => onDone(removeRespond), [removeRespond]);
  useEffect(() => onDone(manyRespond), [manyRespond]);

  const close = () => setState((S) => ({ ...S, confirm: null }));
  const { title, body, public_id } = state.confirm || { title: '', body: '', public_id: [] };

  // AlertDialog 會 portal 到 body，並蓋在編輯器的 Modal（Dialog）之上
  return (
    <AlertDialog open={!!state.confirm} onOpenChange={(open) => !open && close()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction
            className={buttonVariants({ variant: 'destructive' })}
            onClick={() => {
              target.current = state.confirm;
              if (public_id.length === 1) remove({ public_id: public_id[0] });
              else removeMany({ public_ids: public_id });
            }}
          >
            刪除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
});
export default AlbumConfirm;
