import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { brand } from './theme';

const body = 'M336.84 578.42A206 206 0 1 1 687.16 578.42L530 846.4Q512 869.4 494 846.4Z';
const wing = 'M332 450C262 380 194 374 160 408C194 430 200 460 186 492C222 484 248 500 254 532C276 510 306 504 332 514Z';
const smile = 'M476 536q18 24 36 0q18 24 36 0';
const soft = '#A9C2FF';
const pink = '#FF9DB8';

type Props = {
  size: number;
  isLight?: boolean;
};

export function LogoMark({ size, isLight }: Props) {
  const fill = isLight ? '#ffffff' : brand.blue;
  return (
    <Svg width={size} height={size} viewBox="132 142 760 760">
      <G fill={isLight ? '#ffffff' : soft} opacity={isLight ? 0.7 : 1}>
        <Path d={wing} />
        <Path d={wing} transform="translate(1024 0) scale(-1 1)" />
      </G>
      <Ellipse cx={408} cy={270} rx={40} ry={72} rotation={-22} origin="408, 270" fill={brand.yellow} />
      <Ellipse cx={616} cy={270} rx={40} ry={72} rotation={22} origin="616, 270" fill={brand.yellow} />
      <Path d={body} fill={fill} />
      <Circle cx={434} cy={464} r={44} fill={brand.navy} />
      <Circle cx={590} cy={464} r={44} fill={brand.navy} />
      <Circle cx={420} cy={448} r={15} fill="#ffffff" />
      <Circle cx={604} cy={448} r={15} fill="#ffffff" />
      <Ellipse cx={384} cy={540} rx={32} ry={17} fill={pink} />
      <Ellipse cx={640} cy={540} rx={32} ry={17} fill={pink} />
      <Path d={smile} fill="none" stroke={brand.navy} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
