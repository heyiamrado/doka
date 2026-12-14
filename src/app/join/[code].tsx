import { useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/screens/placeholder';

export default function JoinScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return (
    <Placeholder
      pose="hello"
      title={`Join trip ${code}`}
      message="You were invited to a trip."
      checkpoint="CP03"
    />
  );
}
