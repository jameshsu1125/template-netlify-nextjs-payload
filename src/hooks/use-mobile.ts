import { useSyncExternalStore } from 'react';

const MOBILE_BREAKPOINT = 768;

// 專案修改：
// 1. shadcn 原版在 useEffect 內 setState，會被 react-hooks/set-state-in-effect 擋下，
//    改用 useSyncExternalStore 訂閱 matchMedia
// 2. 可傳入門檻（px），Sidebar 用 1024（沿用舊 daisyUI drawer 的 lg），其他預設 768
const subscribeTo = (query: string) => (onChange: () => void) => {
  const mql = window.matchMedia(query);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};

const cache = new Map<string, (onChange: () => void) => () => void>();

export function useIsMobile(breakpoint = MOBILE_BREAKPOINT) {
  const query = `(max-width: ${breakpoint - 1}px)`;
  if (!cache.has(query)) cache.set(query, subscribeTo(query));
  return useSyncExternalStore(
    cache.get(query)!,
    () => window.matchMedia(query).matches,
    () => false, // 伺服器端沒有 window，先當作桌面版
  );
}
