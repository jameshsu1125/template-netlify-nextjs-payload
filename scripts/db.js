// 本機 PostgreSQL（內嵌版，不需要 Docker）：npm run db，按 Ctrl+C 停止
// 不用 `netlify dev` 附的資料庫：它讓所有連線共用一個 session，交易會互相干擾而遺失資料
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

const PORT = 54329;
const databaseDir = resolve(import.meta.dirname, '../.data/postgres');

const db = new EmbeddedPostgres({
  databaseDir,
  port: PORT,
  user: 'postgres',
  password: 'postgres',
  persistent: true,
  // 預設會跟著系統語系，固定下來讓每台電腦的排序一致
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  // 只接受本機連線
  postgresFlags: ['-c', 'listen_addresses=localhost'],
  onLog: () => {},
});

if (!existsSync(resolve(databaseDir, 'PG_VERSION'))) await db.initialise();
await db.start();
console.log(`PostgreSQL 已啟動：localhost:${PORT}，資料放在 .data/postgres`);
