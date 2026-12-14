import { Fragment } from 'react';
import { Platform } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

import { Loader } from './loader';

const steps = ['Packing it up…', 'Flying it over…', 'Writing it down…', 'Almost there…'];

export function Busy({ isBusy }: { isBusy: boolean }) {
  if (!isBusy) return null;
  const Layer = Platform.OS === 'ios' ? FullWindowOverlay : Fragment;
  return (
    <Layer>
      <Loader title="Doka is saving" steps={steps} label="Saving" isLooping />
    </Layer>
  );
}
