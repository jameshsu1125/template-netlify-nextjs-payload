// 一鍵啟動本機開發環境：npm run dev，按 Ctrl+C 全部停止
// 依序處理 Node 版本、套件、設定檢查、資料庫、migration，最後啟動網站
// 參數會轉給 next dev，例如 npm run dev -- -p 3001
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import { delimiter, dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DB_PORT = 54329;
// 一律用本機資料庫：這裡會自動跑 migration，避免 .env.local 指到遠端時改到線上資料
const DB_URL = `postgres://postgres:postgres@localhost:${DB_PORT}/postgres`;

const log = (message) => console.log(`[dev] ${message}`);
const fail = (message) => {
  console.error(`[dev] ${message}`);
  process.exit(1);
};

const children = new Set();
let stopping = false;

const start = (args, options = {}) => {
  const child = spawn(process.execPath, args, { cwd: ROOT, stdio: 'inherit', ...options });
  children.add(child);
  child.exited = new Promise((done) => {
    child.once('error', () => done(1));
    child.once('exit', (code) => done(code ?? 1));
  }).finally(() => children.delete(child));
  return child;
};

// Node 版本不對時，改用 nvm 已安裝的版本重新執行自己
const ensureNodeVersion = async () => {
  const major = readFileSync(resolve(ROOT, '.nvmrc'), 'utf8').trim().replace(/^v/, '');
  if (process.versions.node.split('.')[0] === major) return;

  const versionsDir = resolve(process.env.NVM_DIR ?? resolve(homedir(), '.nvm'), 'versions/node');
  const [version] = (existsSync(versionsDir) ? readdirSync(versionsDir) : [])
    .filter((name) => new RegExp(`^v${major}\\.\\d+\\.\\d+$`).test(name))
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  const node = version && resolve(versionsDir, version, 'bin/node');
  if (!node || !existsSync(node)) {
    fail(`需要 Node ${major}，目前是 ${process.version}。請先執行 nvm install ${major}`);
  }

  log(`目前是 Node ${process.version}，改用 ${version}`);
  const child = spawn(node, [import.meta.filename, ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, PATH: `${dirname(node)}${delimiter}${process.env.PATH}` },
  });
  // Ctrl+C 時終端機會直接通知子程序，這裡只要等它收尾
  process.on('SIGINT', () => {});
  for (const signal of ['SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill(signal));
  process.exit(await new Promise((done) => child.once('exit', (code) => done(code ?? 1))));
};

const installPackages = () => {
  if (existsSync(resolve(ROOT, 'node_modules/.package-lock.json'))) return;
  log('安裝套件');
  const { status } = spawnSync('npm', ['ci'], { cwd: ROOT, stdio: 'inherit' });
  if (status !== 0) fail('套件安裝失敗');
};

// 只檢查有沒有值，不輸出內容
const checkEnv = async () => {
  if (!existsSync(resolve(ROOT, '.env.local'))) {
    fail('找不到 .env.local。請執行 cp .env.example .env.local，再填入 PAYLOAD_SECRET');
  }
  const { default: nextEnv } = await import('@next/env');
  const { combinedEnv } = nextEnv.loadEnvConfig(ROOT, true, { info: () => {}, error: () => {} });
  if (!combinedEnv.PAYLOAD_SECRET) {
    fail('.env.local 的 PAYLOAD_SECRET 沒有值。可以用 openssl rand -hex 32 產生');
  }
};

const isDatabaseRunning = () =>
  new Promise((done) => {
    const socket = connect(DB_PORT, 'localhost');
    socket.once('connect', () => done(true)).once('error', () => done(false));
    socket.once('connect', () => socket.destroy());
  });

// 資料庫放在獨立的 process group，Ctrl+C 時才不會比網站先停
const startDatabase = async () => {
  if (await isDatabaseRunning()) {
    log('沿用已經啟動的資料庫，結束時不會停止它');
    return null;
  }
  const db = start(['scripts/db.js'], { detached: true, stdio: ['ignore', 'pipe', 'inherit'] });
  const ready = new Promise((done) => {
    db.stdout.once('data', () => done(true));
    db.exited.then(() => done(false));
  });
  db.stdout.on('data', (data) => process.stdout.write(`[dev] ${data}`));
  if (!(await ready) && !stopping) fail('資料庫啟動失敗');
  return db;
};

// 網站就緒後開啟瀏覽器；不是在終端機執行（例如 CI、工具預覽）或設定 BROWSER=none 時不開
const openBrowserWhenReady = (startedAt) => {
  if (!process.stdout.isTTY || process.env.BROWSER === 'none') return;
  const timer = setInterval(() => {
    let info;
    try {
      // Next.js 就緒後會把實際網址寫在這裡，3000 被占用而換連接埠時也正確
      info = JSON.parse(readFileSync(resolve(ROOT, '.next/dev/lock'), 'utf8'));
    } catch {
      return;
    }
    // 上次執行留下的檔案不算
    if (!info.appUrl || !(info.startedAt >= startedAt)) return;
    clearInterval(timer);
    const [command, args] = {
      darwin: ['open', [info.appUrl]],
      win32: ['cmd', ['/c', 'start', '', info.appUrl]],
    }[process.platform] ?? ['xdg-open', [info.appUrl]];
    spawn(command, args, { stdio: 'ignore' }).once('error', () =>
      log(`無法自動開啟瀏覽器，請自行開啟 ${info.appUrl}`),
    );
  }, 300);
};

await ensureNodeVersion();
installPackages();
await checkEnv();
process.env.NETLIFY_DB_URL = DB_URL;

let db = null;
const stop = async (code) => {
  if (db) {
    db.kill('SIGTERM');
    await db.exited;
    log('資料庫已停止');
  }
  process.exit(code);
};

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    stopping = true;
    // Ctrl+C 時終端機已經通知過同一組的程序，其他訊號要自己轉送
    for (const child of children) if (child !== db && signal !== 'SIGINT') child.kill(signal);
  });
}

db = await startDatabase();
if (stopping) await stop(0);

log('更新資料表');
const migrated = await start(['node_modules/payload/bin.js', 'migrate']).exited;
if (stopping) await stop(0);
if (migrated !== 0) {
  console.error('[dev] migration 失敗，網站沒有啟動');
  await stop(1);
}

log('啟動網站，後台在 /admin');
openBrowserWhenReady(Date.now());
const code = await start(['node_modules/next/dist/bin/next', 'dev', ...process.argv.slice(2)])
  .exited;
await stop(stopping ? 0 : code);
