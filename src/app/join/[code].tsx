import { useLocalSearchParams } from 'expo-router';

import { Join } from '@/screens/join';

export default function JoinCodeScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <Join code={code} />;
}
