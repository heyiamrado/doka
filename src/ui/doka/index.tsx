import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { useBlink, useHop, useLoop, usePop } from './motion';
import {
  Arm,
  Body,
  Drop,
  Eyes,
  FlagCloth,
  Foot,
  FlagPole,
  Grin,
  HappyEyes,
  LeftWing,
  Pack,
  Paws,
  RightWing,
  Shadow,
  Smile,
  Sparkles,
  Straps,
  Tail,
  Worried,
} from './parts';

export type DokaPose = 'hello' | 'cheer' | 'explore' | 'oops' | 'mark' | 'shy' | 'run';

const at = (x: number, y: number) => `${(x / 512) * 100}% ${(y / 512) * 100}%`;

function Layer({ children, style, origin }: { children: ReactNode; style?: object; origin?: string }) {
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: origin }, style]}>
      <Svg viewBox="0 0 512 512" width="100%" height="100%">
        {children}
      </Svg>
    </Animated.View>
  );
}

const useSwing = (value: SharedValue<number>, from: number, to: number) =>
  useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(value.value, [0, 1], [from, to])}deg` }] }));

const face = {
  hello: { eyes: <Eyes dx={4} dy={-4} />, mouth: <Smile />, arms: <Arm x={322} y={366} angle={-34} /> },
  cheer: { eyes: <HappyEyes />, mouth: <Grin />, arms: null },
  explore: {
    eyes: <Eyes dx={-12} />,
    mouth: <Smile />,
    arms: (
      <>
        <Arm x={190} y={366} angle={34} />
        <Arm x={322} y={366} angle={-34} />
      </>
    ),
  },
  oops: {
    eyes: <Eyes dy={10} />,
    mouth: <Worried />,
    arms: (
      <>
        <Arm x={184} y={380} angle={14} />
        <Arm x={328} y={380} angle={-14} />
      </>
    ),
  },
  run: { eyes: <Eyes dx={-8} dy={-2} />, mouth: <Grin />, arms: null },
  shy: {
    eyes: <HappyEyes />,
    mouth: <Smile />,
    arms: <Paws />,
  },
  mark: {
    eyes: <Eyes dx={4} dy={-4} />,
    mouth: <Smile />,
    arms: (
      <>
        <Arm x={190} y={366} angle={34} />
        <Arm x={322} y={366} angle={-34} />
      </>
    ),
  },
};

type Props = {
  pose?: DokaPose;
  size?: number;
  facing?: 'left' | 'right';
  hasPack?: boolean;
};

export function Doka({ pose = 'hello', size = 160, facing = 'left', hasPack = false }: Props) {
  const breathe = useLoop(1800);
  const sway = useLoop(1300);
  const flap = useLoop(700);
  const quick = useLoop(420);
  const stride = useLoop(200);
  const fall = useLoop(1100, false);
  const blink = useBlink();
  const hop = useHop();
  const pop = usePop(pose);

  const isCheer = pose === 'cheer';
  const isRunning = pose === 'run';
  const waves = pose === 'hello' || isCheer;

  const bob = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          (isCheer ? -hop.value * size * 0.07 : 0) +
          (isRunning ? -Math.abs(stride.value - 0.5) * size * 0.08 : 0) +
          pop.value * size * 0.03,
      },
      { scaleY: 1 + breathe.value * 0.03 - pop.value * 0.1 },
      { scaleX: 1 - breathe.value * 0.015 + pop.value * 0.07 },
    ],
  }));
  const shadow = useAnimatedStyle(() => ({ transform: [{ scaleX: isCheer ? 1 - hop.value * 0.3 : 1 }] }));
  const eyes = useAnimatedStyle(() => ({ transform: [{ scaleY: isCheer ? 1 : blink.value }] }));
  const tail = useSwing(sway, -6, 9);
  const leftWing = useSwing(flap, 10, -12);
  const rightWing = useSwing(flap, -10, 12);
  const leftWave = useSwing(quick, -22, 16);
  const rightWave = useSwing(quick, 22, -16);
  const leftSwing = useSwing(stride, -20, 20);
  const rightSwing = useSwing(stride, 20, -20);
  const leftStep = useAnimatedStyle(() => ({
    transform: [{ translateY: isRunning ? -stride.value * size * 0.035 : 0 }],
  }));
  const rightStep = useAnimatedStyle(() => ({
    transform: [{ translateY: isRunning ? -(1 - stride.value) * size * 0.035 : 0 }],
  }));
  const flag = useAnimatedStyle(() => ({
    transform: [
      { scaleY: interpolate(sway.value, [0, 1], [0.8, 1]) },
      { skewY: `${interpolate(sway.value, [0, 1], [-8, 6])}deg` },
    ],
  }));
  const sparkle = useAnimatedStyle(() => ({
    opacity: interpolate(quick.value, [0, 1], [0.35, 1]),
    transform: [{ scale: interpolate(quick.value, [0, 1], [0.94, 1.04]) }],
  }));
  const drop = useAnimatedStyle(() => ({
    opacity: 1 - fall.value,
    transform: [{ translateY: fall.value * size * 0.05 }],
  }));

  const { eyes: eyesArt, mouth, arms } = face[pose];
  const feet = (
    <>
      <Layer style={leftStep}>
        <Foot x={212} />
      </Layer>
      <Layer style={rightStep}>
        <Foot x={300} />
      </Layer>
    </>
  );

  return (
    <View
      style={{ width: size, height: size, transform: [{ scaleX: facing === 'right' ? -1 : 1 }] }}
      accessible={false}
    >
      <Layer style={shadow} origin={at(256, 472)}>
        <Shadow />
      </Layer>
      {pose === 'explore' ? (
        <>
          <Layer>
            <FlagPole />
          </Layer>
          <Layer style={flag} origin={at(64, 372)}>
            <FlagCloth />
          </Layer>
        </>
      ) : null}
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: at(256, 470) }, bob]}>
        {waves ? (
          <Layer style={leftWave} origin={at(112, 322)}>
            <Arm x={96} y={296} angle={-40} long />
          </Layer>
        ) : null}
        {isCheer ? (
          <Layer style={rightWave} origin={at(400, 322)}>
            <Arm x={416} y={296} angle={40} long />
          </Layer>
        ) : null}
        {isRunning ? (
          <>
            <Layer style={leftSwing} origin={at(118, 320)}>
              <Arm x={112} y={352} angle={12} />
            </Layer>
            <Layer style={rightSwing} origin={at(394, 320)}>
              <Arm x={400} y={352} angle={-12} />
            </Layer>
          </>
        ) : null}
        <Layer style={tail} origin={at(345, 410)}>
          <Tail />
        </Layer>
        <Layer style={leftWing} origin={at(124, 236)}>
          <LeftWing />
        </Layer>
        <Layer style={rightWing} origin={at(388, 236)}>
          <RightWing />
        </Layer>
        {hasPack ? (
          <Layer>
            <Pack />
          </Layer>
        ) : null}
        {isRunning ? feet : null}
        <Layer>
          <Body />
          {mouth}
          {hasPack ? <Straps /> : null}
        </Layer>
        {isRunning ? null : feet}
        <Layer style={eyes} origin={at(256, 274)}>
          {eyesArt}
        </Layer>
        {arms ? <Layer>{arms}</Layer> : null}
      </Animated.View>
      {isCheer ? (
        <Layer style={sparkle} origin={at(256, 140)}>
          <Sparkles />
        </Layer>
      ) : null}
      {pose === 'oops' ? (
        <Layer style={drop}>
          <Drop />
        </Layer>
      ) : null}
    </View>
  );
}
