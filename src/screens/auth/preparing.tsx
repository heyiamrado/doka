import { Loader } from '@/ui';

const steps = ['Packing the backpack…', 'Unfolding the map…', 'Counting the coins…', 'Ready to go!'];

export function Preparing() {
  return <Loader title="Doka is preparing" steps={steps} label="Doka is preparing your trips" />;
}
