import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import useInsert from '@/hooks/useInsert';
import useThemes from '@/hooks/useThemes';
import useUpdate from '@/hooks/useUpdate';
import { Context } from '@/settings/constant';
import {
  BUILTIN_THEMES,
  TThemeOverrides,
  TThemeParams,
  getStoredTheme,
  isBuiltinTheme,
  setThemeOverrides,
  setStoredTheme,
  useThemeOverrides,
} from '@/settings/theme';
import { ActionType, AlertType, UserType } from '@/settings/type';
import { BracesIcon, PaintbrushIcon, RotateCcwIcon, SaveIcon, Trash2Icon } from 'lucide-react';
import { lazy, memo, Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AddThemeDialog, CssDialog } from './dialogs';
import Editor from './editor';
import ThemeList from './list';

// 預覽含 recharts、日曆、輪播等較大的套件，延遲載入，避免打進後台主 bundle
const Preview = lazy(() => import('./preview'));

const THEME_COLLECTION = 'theme';

const same = (a?: TThemeParams, b?: TThemeParams) => JSON.stringify(a) === JSON.stringify(b);

/** 只取參數（去掉 name），存進 DB 與比較時用 */
const toParams = ({ scheme, colors, radius, border }: TThemeParams): TThemeParams => ({
  scheme,
  colors,
  radius,
  border,
});

const builtinOf = (name: string) => {
  const theme = BUILTIN_THEMES.find((item) => item.name === name);
  return theme ? toParams(theme) : undefined;
};

/**
 * 主題管理（僅 admin）：比照 daisyUI theme generator，左邊選主題、中間調參數、右邊即時預覽。
 * 修改先存在 drafts（只影響預覽），按「儲存」才寫進 MongoDB 並套用到全站（前台也會讀）。
 */
const ThemePage = memo(() => {
  const [context, setContext] = useContext(Context);
  const navigate = useNavigate();
  const savedOverrides = useThemeOverrides();

  const [saved, loadSaved] = useThemes();
  const [inserted, insert] = useInsert();
  const [updated, update] = useUpdate();

  const [drafts, setDrafts] = useState<TThemeOverrides>(savedOverrides);
  const [touched, setTouched] = useState(false);
  const [selected, setSelected] = useState(() => getStoredTheme());
  const [adding, setAdding] = useState(false);
  const [showCss, setShowCss] = useState(false);
  const pending = useRef<TThemeOverrides>({});

  const isAdmin = context.user.type === UserType.Admin;

  useEffect(() => {
    if (!isAdmin) navigate('/home');
    else loadSaved();
  }, [isAdmin]);

  // 還沒動過時，跟著最新的已儲存資料走（例如 API 晚一點才回來）
  useEffect(() => {
    if (!touched) setDrafts(savedOverrides);
  }, [savedOverrides]);

  const alert = (type: AlertType, body: string) =>
    setContext({ type: ActionType.Alert, state: { enabled: true, type, body } });

  const onSaved = (respond?: { res: boolean; msg: string }) => {
    if (!respond) return;
    if (respond.res) {
      setThemeOverrides(pending.current);
      setTouched(false);
      alert(AlertType.Success, '主題已儲存，全站已套用');
      loadSaved();
    } else {
      alert(AlertType.Error, respond.msg || '儲存失敗');
    }
  };

  useEffect(() => onSaved(inserted), [inserted]);
  useEffect(() => onSaved(updated), [updated]);

  const paramsOf = (name: string): TThemeParams | undefined => drafts[name] ?? builtinOf(name);

  // 選取的主題被刪掉（或不存在）時退回 shadcn
  const current = paramsOf(selected) ? selected : 'shadcn';
  const params = paramsOf(current)!;
  const original = builtinOf(current);
  const builtin = isBuiltinTheme(current);
  const modified = builtin && !!drafts[current];
  const dirty = JSON.stringify(drafts) !== JSON.stringify(savedOverrides);

  const items = useMemo(() => {
    const toItem = (name: string, theme: TThemeParams) => ({
      ...theme,
      name,
      modified: !!drafts[name] && isBuiltinTheme(name),
      unsaved: !same(drafts[name], savedOverrides[name]),
    });
    return {
      builtin: BUILTIN_THEMES.map((theme) =>
        toItem(theme.name, drafts[theme.name] ?? toParams(theme)),
      ),
      custom: Object.entries(drafts)
        .filter(([name]) => !isBuiltinTheme(name))
        .map(([name, theme]) => toItem(name, theme)),
    };
  }, [drafts, savedOverrides]);

  const edit = (next: TOverridesUpdater) => {
    setDrafts((prev) => next(prev));
    setTouched(true);
  };

  const onChange = (next: TThemeParams) =>
    edit((prev) => {
      // 內建主題改回原值時移除覆寫，不留一筆一樣的資料
      if (original && same(next, original)) {
        const rest = { ...prev };
        delete rest[current];
        return rest;
      }
      return { ...prev, [current]: toParams(next) };
    });

  const onReset = () =>
    edit((prev) => {
      const rest = { ...prev };
      delete rest[current];
      return rest;
    });

  const onAdd = (name: string) => {
    edit((prev) => ({ ...prev, [name]: structuredClone(toParams(params)) }));
    setSelected(name);
    setAdding(false);
  };

  const onSave = () => {
    pending.current = drafts;
    const data = { data: JSON.stringify(drafts) };
    const doc = saved?.data[0] as { _id?: string } | undefined;
    if (doc?._id) {
      update({ collection: THEME_COLLECTION, data: { _id: doc._id, data } });
    } else {
      insert({ collection: THEME_COLLECTION, data });
    }
  };

  const onDiscard = () => {
    setDrafts(savedOverrides);
    setTouched(false);
  };

  if (!isAdmin) return null;

  return (
    <div className='flex flex-col gap-4 lg:h-[calc(100svh-2.5rem)]'>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <h1 className='text-xl font-semibold'>主題管理</h1>
          <p className='text-muted-foreground text-sm'>
            修改會先顯示在右側預覽，按「儲存」後套用到前後台所有使用者。
          </p>
        </div>
        {dirty && (
          <Button variant='outline' onClick={onDiscard}>
            捨棄變更
          </Button>
        )}
        <Button disabled={!dirty} onClick={onSave}>
          <SaveIcon data-icon='inline-start' />
          儲存
        </Button>
      </div>

      <div className='grid min-h-0 flex-1 gap-4 lg:grid-cols-[13rem_18rem_minmax(0,1fr)]'>
        <div className='relative max-h-72 overflow-y-auto lg:max-h-none'>
          <ThemeList
            custom={items.custom}
            builtin={items.builtin}
            selected={current}
            onSelect={setSelected}
            onAdd={() => setAdding(true)}
          />
        </div>

        <div className='relative flex flex-col gap-4 lg:overflow-y-auto lg:pr-1'>
          <div className='flex flex-col gap-2'>
            <div className='flex items-center gap-2'>
              <h2 className='min-w-0 truncate text-lg font-semibold'>{current}</h2>
              <Badge variant='secondary'>{builtin ? '內建' : '自訂'}</Badge>
              {modified && <Badge variant='outline'>已修改</Badge>}
            </div>
            <div className='flex flex-wrap gap-2'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='outline'
                    size='sm'
                    disabled={!!drafts[current] && !same(drafts[current], savedOverrides[current])}
                    onClick={() => setStoredTheme(current)}
                  >
                    <PaintbrushIcon data-icon='inline-start' />
                    使用
                  </Button>
                </TooltipTrigger>
                <TooltipContent>把我的後台切換成這個主題（未儲存的修改要先儲存）</TooltipContent>
              </Tooltip>
              <Button variant='outline' size='sm' onClick={() => setShowCss(true)}>
                <BracesIcon data-icon='inline-start' />
                CSS
              </Button>
              {builtin ? (
                <Button variant='outline' size='sm' disabled={!modified} onClick={onReset}>
                  <RotateCcwIcon data-icon='inline-start' />
                  還原預設
                </Button>
              ) : (
                <Button variant='outline' size='sm' onClick={onReset}>
                  <Trash2Icon data-icon='inline-start' />
                  刪除
                </Button>
              )}
            </div>
          </div>
          <Editor params={params} original={original} onChange={onChange} />
        </div>

        {/* relative：讓預覽裡絕對定位的隱藏元素（cmdk 的 label、sr-only…）以捲動區為基準，不會把整頁撐高 */}
        <div className='relative min-w-0 lg:overflow-y-auto'>
          <Suspense fallback={<Skeleton className='h-96 w-full rounded-xl' />}>
            <Preview params={params} />
          </Suspense>
        </div>
      </div>

      <AddThemeDialog
        open={adding}
        from={current}
        exists={(name) => !!paramsOf(name)}
        onOpenChange={setAdding}
        onAdd={onAdd}
      />
      <CssDialog
        theme={showCss ? { ...params, name: current } : undefined}
        onOpenChange={setShowCss}
      />
    </div>
  );
});

type TOverridesUpdater = (prev: TThemeOverrides) => TThemeOverrides;

export default ThemePage;
