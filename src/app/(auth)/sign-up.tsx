import { Auth } from '@/screens/auth';

export { ErrorBoundary } from '@/screens/error-screen';

export default function SignUpScreen() {
  return <Auth start="sign-up" />;
}
