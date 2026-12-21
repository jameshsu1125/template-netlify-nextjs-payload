import { ACCESS_LOGOUT_PATH } from './paths';

/** 正式環境的登入頁沒有密碼表單，只說明要從哪裡登入 */
export const LoginNotice = () => {
  if (process.env.NODE_ENV !== 'production') return null;
  const { ADMIN_URL } = process.env;
  return (
    <div>
      <h1>無法進入後台</h1>
      {ADMIN_URL ? (
        <>
          <p>
            請從<a href={`${ADMIN_URL.replace(/\/+$/, '')}/admin`}>後台網址</a>登入。
          </p>
          <p>如果登入後仍看到這一頁，代表這個 email 沒有後台帳號或已被停用，請聯絡管理員。</p>
          <p>
            <a href={ACCESS_LOGOUT_PATH}>改用其他 email 登入</a>
          </p>
        </>
      ) : (
        <p>這個網站尚未設定後台登入。</p>
      )}
    </div>
  );
};
