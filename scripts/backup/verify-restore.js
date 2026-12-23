// 檢查還原後的網站：以未登入狀態打開每一則已發布的活動，下載圖片與附件並比對
// 執行紀錄可能是公開的，只印數量與編號，不印標題或檔名
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import pg from 'pg';

const { NETLIFY_DB_URL, COMPARE_URL, SITE = 'http://localhost:3000' } = process.env;

const fail = (message) => {
  console.error(`[drill] 失敗：${message}`);
  process.exit(1);
};
const hash = (data) => createHash('sha256').update(data).digest('hex');
const download = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) }).catch(() => null);
  return response?.ok ? Buffer.from(await response.arrayBuffer()) : null;
};

for (let attempt = 0; !(await download(SITE)); attempt += 1) {
  if (attempt >= 30) fail('網站沒有啟動');
  await sleep(1000);
}

const db = new pg.Client({ connectionString: NETLIFY_DB_URL });
await db.connect();
const { rows: events } = await db.query(
  `SELECT id, slug FROM events WHERE _status = 'published' ORDER BY id`,
);
const { rows: media } = await db.query('SELECT filename, filesize FROM media');
const sizes = new Map(media.map(({ filename, filesize }) => [filename, Number(filesize)]));

// 序號沒有重設好時，新增內容會撞到既有的 id。試完就取消，不留下資料
await db.query('BEGIN');
await db
  .query(`INSERT INTO events (title) VALUES ('drill')`)
  .catch(() => fail('還原後無法新增活動'));
await db.query('ROLLBACK');
await db.end();

const checked = new Set();
for (const { id, slug } of events) {
  const page = await download(`${SITE}/events/${encodeURIComponent(slug)}`);
  if (!page) fail(`活動 ${id} 打不開`);
  const paths = page.toString().matchAll(/(?:href|src)="(\/files\/[^"]+)"/g);
  for (const [, path] of paths) {
    if (checked.has(path)) continue;
    checked.add(path);
    const file = await download(SITE + path);
    if (!file) fail(`活動 ${id} 的第 ${checked.size} 個檔案無法下載`);
    // 檔案大小是上傳時記在資料庫的，和還原出來的檔案各自獨立
    const name = decodeURIComponent(path.slice('/files/'.length));
    if (file.length !== sizes.get(name)) fail(`活動 ${id} 的第 ${checked.size} 個檔案大小不符`);
    if (COMPARE_URL) {
      const original = await download(new URL(path, COMPARE_URL));
      if (!original) fail(`線上網站讀不到第 ${checked.size} 個檔案`);
      if (hash(original) !== hash(file)) fail(`第 ${checked.size} 個檔案和線上網站的內容不同`);
    }
  }
}

if (!events.length || !checked.size) fail('備份裡沒有含檔案的已發布活動，無法證明還原有效');
console.warn(
  `[drill] 通過：${events.length} 則活動、${checked.size} 個檔案${COMPARE_URL ? '，內容和線上網站相同' : '，大小和資料庫紀錄相同'}`,
);
