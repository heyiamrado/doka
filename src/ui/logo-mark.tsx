import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { brand } from './theme';

const letter = 'M336 318H470A230 230 0 0 1 470 778H336A64 64 0 0 1 272 714V382A64 64 0 0 1 336 318Z';
const pin = 'M790 666.5L752.25 612.29A46 46 0 1 1 827.75 612.29Z';
const tail = 'M640 742C712 770 784 742 790 668';
const spikes = 'M418 322q16 -46 32 0q16 -58 32 0q16 -46 32 0z';
const smile = 'M448 588q17 20 34 0q17 20 34 0';
const soft = '#A9C2FF';
const pink = '#FF9DB8';

type Props = {
  size: number;
  isLight?: boolean;
};

export function LogoMark({ size, isLight }: Props) {
  const body = isLight ? '#ffffff' : brand.blue;
  const spike = isLight ? '#ffffff' : soft;
  return (
    <Svg width={size} height={size} viewBox="254 221 600 600">
      <Path d={tail} fill="none" stroke={body} strokeWidth={34} strokeLinecap="round" />
      <Path d={pin} fill={brand.yellow} />
      <Circle cx={790} cy={586} r={17} fill="#ffffff" />
      <Ellipse cx={362} cy={312} rx={30} ry={56} rotation={-18} origin="362, 312" fill={brand.yellow} />
      <Ellipse cx={560} cy={312} rx={30} ry={56} rotation={18} origin="560, 312" fill={brand.yellow} />
      <Path d={spikes} fill={spike} />
      <Path d={letter} fill={body} />
      <Ellipse cx={424} cy={530} rx={30} ry={37} fill={brand.navy} />
      <Ellipse cx={540} cy={530} rx={30} ry={37} fill={brand.navy} />
      <Circle cx={434} cy={516} r={11} fill="#ffffff" />
      <Circle cx={550} cy={516} r={11} fill="#ffffff" />
      <Ellipse cx={392} cy={592} rx={30} ry={15} fill={pink} />
      <Ellipse cx={572} cy={592} rx={30} ry={15} fill={pink} />
      <Path d={smile} fill="none" stroke={brand.navy} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
