import Svg, { Circle, Path } from 'react-native-svg';

import { brand } from './theme';

const letter =
  'M132 88H262C372 88 448 162 448 256C448 350 372 424 262 424H132C109 424 92 407 92 384V128C92 105 109 88 132 88Z';

const pin = 'M266 377L194 270A86 86 0 1 1 338 270Z';

type Props = {
  size: number;
  isLight?: boolean;
};

export function LogoMark({ size, isLight }: Props) {
  const body = isLight ? '#ffffff' : brand.blue;
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Path d={letter} fill={body} />
      <Path d={pin} fill={brand.yellow} />
      <Circle cx={266} cy={222} r={32} fill={brand.blue} />
    </Svg>
  );
}
