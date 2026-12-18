import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth0 } from '@auth0/auth0-react';
import { memo } from 'react';

/**
 * shown when Auth0 signed the user in but the backend refused the access token.
 * it keeps the reason on screen and always offers a way out, so a failed login
 * can never trap the user on a page with no logout button.
 */
const LoginFailed = memo(({ msg }: { msg: string }) => {
  const { logout, loginWithRedirect } = useAuth0();

  return (
    <div className='flex h-full w-full items-center justify-center p-4'>
      <Card className='w-full max-w-md shadow-xl'>
        <CardHeader>
          <CardTitle>無法進入後台</CardTitle>
          <CardDescription>Auth0 登入成功，但後端拒絕了這個 access token。</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant='destructive'>
            <AlertDescription className='break-all text-current'>{msg}</AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter className='justify-end gap-2'>
          <Button variant='ghost' onClick={() => logout()}>
            登出
          </Button>
          <Button onClick={() => loginWithRedirect()}>重新登入</Button>
        </CardFooter>
      </Card>
    </div>
  );
});
export default LoginFailed;
