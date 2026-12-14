import { Image } from 'expo-image';

import cheer from '@/assets/mascot/cheer.svg';
import explore from '@/assets/mascot/explore.svg';
import hello from '@/assets/mascot/hello.svg';
import mark from '@/assets/mascot/mark.svg';
import oops from '@/assets/mascot/oops.svg';

const poses = { hello, cheer, explore, oops, mark };

export type MascotPose = keyof typeof poses;

type Props = {
  pose?: MascotPose;
  size?: number;
};

export function Mascot({ pose = 'hello', size = 160 }: Props) {
  return (
    <Image
      source={poses[pose]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
