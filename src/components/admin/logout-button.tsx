import { Logout } from '@payloadcms/ui';
import { ACCESS_LOGOUT_PATH } from './paths';

/** 正式環境要登出 Cloudflare，只登出 Payload 會馬上又被自動登入 */
export const LogoutButton = () =>
  process.env.NODE_ENV === 'production' ? (
    <a href={ACCESS_LOGOUT_PATH} className='nav__log-out'>
      登出
    </a>
  ) : (
    <Logout />
  );
