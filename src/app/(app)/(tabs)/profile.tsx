import type { PlaceholderLink } from '@/screens/placeholder';
import { Placeholder } from '@/screens/placeholder';

const links: PlaceholderLink[] = [
  { label: 'Welcome screen', href: '/welcome' },
  { label: 'Join a trip with a code', href: '/join/ABC123' },
  { label: 'Sync issues', href: '/sync-issues' },
];

const devLinks: PlaceholderLink[] = __DEV__ ? [{ label: 'Component gallery', href: '/dev/gallery' }] : [];

export default function ProfileScreen() {
  return (
    <Placeholder
      heading="Profile"
      pose="hello"
      title="Hi, traveler"
      message="Your points, badges and settings will live here."
      checkpoint="CP02"
      links={[...links, ...devLinks]}
    />
  );
}
