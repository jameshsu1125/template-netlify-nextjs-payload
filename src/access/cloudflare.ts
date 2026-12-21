import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { AuthStrategy, BasePayload } from 'payload';

const {
  CF_ACCESS_TEAM_DOMAIN: TEAM_DOMAIN,
  CF_ACCESS_AUD: AUDIENCE,
  ADMIN_URL,
  ADMIN_EMAIL,
} = process.env;

const toOrigin = (value = '') => (URL.canParse(value) ? new URL(value).origin : '');
const ISSUER = toOrigin(TEAM_DOMAIN);
const ADMIN_ORIGIN = toOrigin(ADMIN_URL);

/** 三個變數都有值才接受 Cloudflare 登入；少一個就等於沒有人能登入，不會變成不檢查 */
const isConfigured = Boolean(ISSUER && AUDIENCE && ADMIN_ORIGIN);

// 公鑰會自動快取與輪替
const keySet = isConfigured
  ? createRemoteJWKSet(new URL('/cdn-cgi/access/certs', ISSUER))
  : undefined;

const verifyEmail = async (token: string): Promise<string | null> => {
  if (!keySet) return null;
  try {
    const { payload } = await jwtVerify(token, keySet, {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ['RS256'],
      requiredClaims: ['exp', 'email'],
    });
    return typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : null;
  } catch (error) {
    // 只記錄原因，不記錄憑證內容
    console.warn('Cloudflare Access 憑證無效', (error as { code?: string }).code ?? '無法取得公鑰');
    return null;
  }
};

const findUser = async (payload: BasePayload, email: string) => {
  const { docs } = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
  });
  return docs[0] ?? null;
};

/** 還沒有任何帳號時，只有 ADMIN_EMAIL 本人登入才會建立第一位管理員 */
const createFirstAdmin = async (payload: BasePayload, email: string) => {
  if (!ADMIN_EMAIL || email !== ADMIN_EMAIL.trim().toLowerCase()) return null;
  if ((await payload.count({ collection: 'users' })).totalDocs > 0) return null;
  try {
    return await payload.create({
      collection: 'users',
      data: { email, role: 'admin', active: true },
    });
  } catch {
    // 後台會同時送出多個請求，帳號可能剛被另一個請求建立
    return findUser(payload, email);
  }
};

/**
 * Cloudflare Access 只負責確認 email，能不能進後台由 users 的角色與啟用狀態決定。
 * 每個請求都會驗證憑證並重查帳號，所以停用後立即失效；直接開 *.netlify.app 沒有憑證，進不來。
 */
export const cloudflareAccess: AuthStrategy = {
  name: 'cloudflare-access',
  authenticate: async ({ headers, payload }) => {
    const token = headers.get('cf-access-jwt-assertion');
    if (!token) return { user: null };

    // 瀏覽器送出表單與寫入請求時一定會帶 Origin；不是從後台網址送出的一律不算登入，防止 CSRF
    const origin = headers.get('origin');
    if (origin && origin !== ADMIN_ORIGIN) return { user: null };

    const email = await verifyEmail(token);
    if (!email) return { user: null };

    const user = (await findUser(payload, email)) ?? (await createFirstAdmin(payload, email));
    return {
      user: user?.active ? { ...user, collection: 'users', _strategy: 'cloudflare-access' } : null,
    };
  },
};
