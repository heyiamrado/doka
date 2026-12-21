import { Auth } from '@/screens/auth';

export { ErrorBoundary } from '@/screens/error-screen';

export default function SignInScreen() {
  return <Auth start="sign-in" />;
}
