import { revalidatePath, revalidateTag } from 'next/cache';

/** 可公開檔案清單（lib/files.ts）的快取標籤 */
export const PUBLIC_FILES_TAG = 'public-files';

/**
 * 讓所有公開頁、sitemap 與可公開檔案清單的快取失效，下一次瀏覽就會重新產生。
 * 首頁、列表、內文連結與檔案說明會互相引用，所以一次全部更新，不逐頁判斷。
 */
const revalidateSite = () => {
  try {
    // 先處理檔案權限；expire: 0 代表不再使用舊清單，下架後立即擋下
    revalidateTag(PUBLIC_FILES_TAG, { expire: 0 });
    revalidatePath('/', 'layout');
  } catch (error) {
    // 用指令執行（migration、匯入腳本）時沒有 Next.js 的快取可更新；其他錯誤也不該讓存檔失敗
    if (!String(error).includes('static generation store missing')) console.error(error);
  }
};

/**
 * 不看狀態、每次存檔或刪除都更新。內容另有草稿時下架，前後兩版都會是草稿，
 * 只看狀態會漏掉而讓已下架的內容留在線上。
 */
export const revalidateHooks = {
  afterChange: [revalidateSite],
  afterDelete: [revalidateSite],
};
