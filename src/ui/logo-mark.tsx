import Svg, { Defs, Ellipse, G, Mask, Path, Rect } from 'react-native-svg';

import { brand } from './theme';

const body = 'M336.84 578.42A206 206 0 1 1 687.16 578.42L530 846.4Q512 869.4 494 846.4Z';

type Props = {
  size: number;
  isLight?: boolean;
};

export function LogoMark({ size, isLight }: Props) {
  return (
    <Svg width={size} height={size} viewBox="132 142 760 760">
      <Defs>
        <Mask id="doka">
          <Path d={body} fill="#ffffff" />
          <G fill="#000000">
            <Ellipse cx={400} cy={234} rx={54} ry={86} rotation={-26} origin="400, 234" />
            <Ellipse cx={624} cy={234} rx={54} ry={86} rotation={26} origin="624, 234" />
            <Rect x={408} y={426} width={60} height={96} rx={30} />
            <Rect x={556} y={426} width={60} height={96} rx={30} />
          </G>
        </Mask>
      </Defs>
      <Rect x={132} y={142} width={760} height={760} fill={isLight ? '#ffffff' : brand.blue} mask="url(#doka)" />
      <Ellipse cx={400} cy={234} rx={38} ry={70} rotation={-26} origin="400, 234" fill={brand.yellow} />
      <Ellipse cx={624} cy={234} rx={38} ry={70} rotation={26} origin="624, 234" fill={brand.yellow} />
    </Svg>
  );
}
