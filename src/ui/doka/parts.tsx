import { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { dokaColors as c } from '../theme';

export function Shadow() {
  return <Ellipse cx={256} cy={472} rx={120} ry={12} fill={c.ink} opacity={0.1} />;
}

export function Tail() {
  return (
    <>
      <Path
        d="M330 388 C420 404 454 392 459 350 L465 350 C474 412 430 440 330 430 Z"
        fill={c.base}
        stroke={c.base}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path d="M462 268 C434 268 420 292 432 314 L462 352 L492 314 C504 292 490 268 462 268 Z" fill={c.sun} />
      <Circle cx={462} cy={300} r={9} fill={c.white} />
    </>
  );
}

export function LeftWing() {
  return (
    <Path
      d="M128 226 C96 176 52 170 38 190 C52 196 58 206 58 218 C72 214 84 220 88 232 C100 228 112 234 116 246 Z"
      fill={c.wing}
    />
  );
}

export function RightWing() {
  return (
    <Path
      d="M384 226 C416 176 460 170 474 190 C460 196 454 206 454 218 C440 214 428 220 424 232 C412 228 400 234 396 246 Z"
      fill={c.wing}
    />
  );
}

type ArmProps = { x: number; y: number; angle: number; long?: boolean };

export function Arm({ x, y, angle, long }: ArmProps) {
  return (
    <Ellipse
      cx={x}
      cy={y}
      rx={long ? 17 : 15}
      ry={long ? 34 : 26}
      transform={`rotate(${angle} ${x} ${y})`}
      fill={c.base}
    />
  );
}

export function Body() {
  return (
    <>
      <Defs>
        <LinearGradient id="skin" x1="0.3" y1="0" x2="0.7" y2="1">
          <Stop offset="0" stopColor={c.light} />
          <Stop offset="1" stopColor={c.base} />
        </LinearGradient>
      </Defs>
      <Path
        d="M172 160 C160 128 170 102 188 96 C196 116 206 132 220 140 Z"
        fill={c.sun}
        stroke={c.sun}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <Path
        d="M340 160 C352 128 342 102 324 96 C316 116 306 132 292 140 Z"
        fill={c.sun}
        stroke={c.sun}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <Path
        d="M224 148 L236 118 L248 140 L256 108 L264 140 L276 118 L288 148 Z"
        fill={c.wing}
        stroke={c.wing}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <Path
        d="M256 128 C372 128 412 214 412 302 C412 404 346 454 256 454 C166 454 100 404 100 302 C100 214 140 128 256 128 Z"
        fill="url(#skin)"
      />
      <Ellipse cx={256} cy={392} rx={72} ry={52} fill={c.belly} />
      <Ellipse
        cx={190}
        cy={186}
        rx={40}
        ry={20}
        transform="rotate(-28 190 186)"
        fill={c.white}
        opacity={0.28}
      />
      <Ellipse cx={160} cy={316} rx={20} ry={11} fill={c.cheek} />
      <Ellipse cx={352} cy={316} rx={20} ry={11} fill={c.cheek} />
    </>
  );
}

export function Eyes({ dx = 0, dy = 0 }: { dx?: number; dy?: number }) {
  return (
    <>
      <Ellipse cx={204 + dx} cy={274 + dy} rx={27} ry={33} fill={c.ink} />
      <Ellipse cx={308 + dx} cy={274 + dy} rx={27} ry={33} fill={c.ink} />
      <Circle cx={213 + dx} cy={260 + dy} r={10} fill={c.white} />
      <Circle cx={317 + dx} cy={260 + dy} r={10} fill={c.white} />
      <Circle cx={197 + dx} cy={289 + dy} r={4.5} fill={c.white} />
      <Circle cx={301 + dx} cy={289 + dy} r={4.5} fill={c.white} />
    </>
  );
}

export function HappyEyes() {
  return (
    <>
      <Path d="M180 282 q24 -32 48 0" fill="none" stroke={c.ink} strokeWidth={12} strokeLinecap="round" />
      <Path d="M284 282 q24 -32 48 0" fill="none" stroke={c.ink} strokeWidth={12} strokeLinecap="round" />
    </>
  );
}

export function Smile() {
  return (
    <>
      <Path
        d="M262 314 L274 314 L268 324 Z"
        fill={c.white}
        stroke={c.white}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path
        d="M236 310 q10 12 20 0 q10 12 20 0"
        fill="none"
        stroke={c.ink}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

export function Grin() {
  return (
    <>
      <Path
        d="M230 306 h52 q0 36 -26 36 q-26 0 -26 -36 z"
        fill={c.ink}
        stroke={c.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <Path d="M244 332 q12 -12 24 0 q-4 8 -12 8 q-8 0 -12 -8 z" fill={c.cheek} />
      <Path
        d="M262 305 L274 305 L268 315 Z"
        fill={c.white}
        stroke={c.white}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </>
  );
}

export function Worried() {
  return (
    <Path
      d="M234 320 q11 -10 22 0 q11 10 22 0"
      fill="none"
      stroke={c.ink}
      strokeWidth={8}
      strokeLinecap="round"
    />
  );
}

const star = (x: number, y: number, s: number) =>
  `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`;

export function Sparkles() {
  return (
    <>
      <Path d={star(64, 92, 24)} fill={c.sun} />
      <Path d={star(452, 84, 30)} fill={c.sun} />
      <Path d={star(486, 170, 14)} fill={c.sun} />
      <Path d={star(30, 180, 12)} fill={c.sun} />
    </>
  );
}

export function Drop() {
  return <Path d="M372 132 q-18 28 0 38 q18 -10 0 -38 z" fill={c.wing} />;
}

export function FlagPole() {
  return (
    <>
      <Ellipse cx={60} cy={472} rx={16} ry={5} fill={c.ink} opacity={0.1} />
      <Path d="M60 470 V352" stroke={c.ink} strokeWidth={8} strokeLinecap="round" />
    </>
  );
}

export function FlagCloth() {
  return (
    <Path d="M64 354 L112 372 L64 390 Z" fill={c.sun} stroke={c.sun} strokeWidth={6} strokeLinejoin="round" />
  );
}

export function Paws() {
  return (
    <>
      <Ellipse cx={164} cy={306} rx={20} ry={50} transform="rotate(53 164 306)" fill={c.deep} />
      <Ellipse cx={348} cy={306} rx={20} ry={50} transform="rotate(-53 348 306)" fill={c.deep} />
      <Circle cx={206} cy={274} r={34} fill={c.deep} />
      <Circle cx={306} cy={274} r={34} fill={c.deep} />
      <Circle cx={196} cy={262} r={8} fill={c.white} opacity={0.25} />
      <Circle cx={296} cy={262} r={8} fill={c.white} opacity={0.25} />
    </>
  );
}

export function Foot({ x }: { x: number }) {
  return <Ellipse cx={x} cy={456} rx={36} ry={20} fill={c.deep} />;
}

export function Pack() {
  return (
    <>
      <Rect x={118} y={132} width={276} height={250} rx={72} fill={c.pack} />
      <Rect x={150} y={102} width={212} height={58} rx={29} fill={c.roll} />
      <Path d="M192 102 v58 M320 102 v58" stroke={c.packDeep} strokeWidth={10} />
    </>
  );
}

export function Straps() {
  return (
    <>
      <Path
        d="M186 164 C142 210 126 262 128 322"
        fill="none"
        stroke={c.pack}
        strokeWidth={16}
        strokeLinecap="round"
      />
      <Path
        d="M326 164 C370 210 386 262 384 322"
        fill="none"
        stroke={c.pack}
        strokeWidth={16}
        strokeLinecap="round"
      />
      <Circle cx={134} cy={262} r={7} fill={c.sun} />
      <Circle cx={378} cy={262} r={7} fill={c.sun} />
    </>
  );
}

export function Pant() {
  return (
    <Path d="M262 318 q12 30 28 0 z" fill={c.ink} stroke={c.ink} strokeWidth={8} strokeLinejoin="round" />
  );
}
