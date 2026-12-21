// 後台網址的轉送程式：Cloudflare Access 確認身分後，把請求轉到 Netlify。
// 不能直接把 Cloudflare 代理套在 Netlify 網域前，Netlify 會無法更新 HTTPS 憑證。

const TOKEN_HEADER = 'Cf-Access-Jwt-Assertion';

const getCookie = (request, name) =>
  (request.headers.get('Cookie') ?? '')
    .split(/;\s*/)
    .find((item) => item.startsWith(`${name}=`))
    ?.slice(name.length + 1);

const worker = {
  async fetch(request, env) {
    // 憑證的真偽由網站驗證；這裡只擋掉忘記啟用 Access 的情況
    const token = request.headers.get(TOKEN_HEADER) ?? getCookie(request, 'CF_Authorization');
    if (!token) return new Response('尚未啟用 Cloudflare Access', { status: 403 });

    const { pathname, search, origin } = new URL(request.url);
    const target = new URL(env.ORIGIN);
    const headers = new Headers(request.headers);
    headers.set(TOKEN_HEADER, token);

    const response = await fetch(
      new Request(`${target.origin}${pathname}${search}`, new Request(request, { headers })),
      { redirect: 'manual' },
    );

    // 網站回傳完整網址的轉址時，改回後台網址，避免跳離登入範圍
    const location = response.headers.get('Location');
    if (!location?.startsWith(`${target.origin}/`)) return response;
    const result = new Response(response.body, response);
    result.headers.set('Location', origin + location.slice(target.origin.length));
    return result;
  },
};

export default worker;
