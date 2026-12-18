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
import coverImage from './img/OT-integrations-logo-auth0.png';

const Login = memo(() => {
  const { loginWithRedirect } = useAuth0();

  return (
    <div className='flex h-full w-full items-center justify-center'>
      <Card className='w-96 gap-0 overflow-hidden pt-0 shadow-xl'>
        <CardContent className='p-0'>
          <img src={coverImage} alt='logo' className='w-full' />
        </CardContent>
        <CardHeader className='pt-6'>
          <CardTitle>登入 Auth0 以繼續</CardTitle>
          <CardDescription>
            Auth0 身分識別平台允許您自訂登入服務，以符合您的業務需求、技術需求以及客戶群。
          </CardDescription>
        </CardHeader>
        <CardFooter className='justify-end pt-6'>
          <Button onClick={() => loginWithRedirect()}>登入</Button>
        </CardFooter>
      </Card>
    </div>
  );
});
export default Login;
