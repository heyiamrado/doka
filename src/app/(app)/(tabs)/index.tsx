import { Placeholder } from '@/screens/placeholder';

export default function TripsScreen() {
  return (
    <Placeholder
      heading="Trips"
      title="Where to next?"
      message="Plan your first trip and Doka will tag along."
      checkpoint="CP03"
      links={[
        { label: 'New trip', href: '/trip/new' },
        { label: 'Open demo trip', href: '/trip/demo/plan' },
      ]}
    />
  );
}
