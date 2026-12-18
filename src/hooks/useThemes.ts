import { get } from '@/settings/fetcher';
import { parseThemeOverrides, setThemeOverrides } from '@/settings/theme';
import { useState } from 'react';
import { IRespond, TType } from '../../setting';
import { REST_PATH } from '../settings/config';

/**
 * 讀取主題管理頁存的主題（公開 API，不需要登入），成功後立即套用到整站。
 * 不開 LoadingProcess、不需要 Context.Provider；連不上時維持快取 / 內建主題。
 * respond.data[0] 是 theme collection 唯一的那筆（{ _id, data }），沒存過時是空陣列。
 */
const useThemes = () => {
  const [state, setState] = useState<IRespond | undefined>();
  const fetch = async () => {
    try {
      const respond = await get<IRespond>(REST_PATH.themes);
      setState(respond);
      if (respond?.res) {
        const doc = respond.data[0] as TType<'theme'> | undefined;
        setThemeOverrides(parseThemeOverrides(doc?.data));
      }
      return respond;
    } catch {
      return undefined;
    }
  };
  return [state, fetch] as const;
};
export default useThemes;
