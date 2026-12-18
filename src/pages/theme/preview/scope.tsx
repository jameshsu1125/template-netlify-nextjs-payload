import { createContext, CSSProperties, useContext } from 'react';

/**
 * 預覽中的主題變數。外框以 inline style 套用，但 Dialog、Popover、Select 這類元件會 portal 到 body，
 * 吃不到外框的變數，所以它們的 *Content 要另外套上這組 style 與 class（見 useScope）。
 */
export const ScopeContext = createContext<{ style?: CSSProperties; className?: string }>({});

/** 給 portal 出去的 *Content 用：`<PopoverContent {...useScope()}>` */
export const useScope = () => useContext(ScopeContext);
