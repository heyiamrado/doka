import { Platform, type TextStyle } from 'react-native';

const light = {
  primary: '#2A5CF2',
  onPrimary: '#FFFFFF',
  primarySoft: '#EAF1FF',
  sky: '#A9C4FF',
  sun: '#FFC83D',
  success: '#15803D',
  warning: '#B45309',
  danger: '#DC2626',
  bg: '#F5F8FF',
  surface: '#FFFFFF',
  fill: '#EDF1FA',
  text: '#0F1B3D',
  textMuted: '#5B6B8C',
  border: '#E3EAF7',
};

export type Colors = Record<keyof typeof light, string>;

const dark: Colors = {
  primary: '#6E9BFF',
  onPrimary: '#0B1020',
  primarySoft: '#16224A',
  sky: '#3A57A8',
  sun: '#FFD466',
  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
  bg: '#0B1020',
  surface: '#141A2E',
  fill: '#1C2440',
  text: '#F1F5FF',
  textMuted: '#9AA8C7',
  border: '#232B45',
};

export const palette = { light, dark };

const glow = ['rgba(255, 255, 255, 0.55)', 'rgba(255, 200, 61, 0.45)', 'rgba(255, 111, 168, 0.35)'];

export const glass = {
  light: {
    from: '#5B8BFF',
    via: '#2A5CF2',
    to: '#1F45C9',
    glow,
    ink: '#FFFFFF',
    sheen: 'rgba(255, 255, 255, 0.3)',
    edge: 'rgba(255, 255, 255, 0.35)',
    track: 'rgba(255, 255, 255, 0.28)',
  },
  dark: {
    from: '#3E66EC',
    via: '#24419E',
    to: '#142052',
    glow,
    ink: '#FFFFFF',
    sheen: 'rgba(255, 255, 255, 0.18)',
    edge: 'rgba(169, 196, 255, 0.3)',
    track: 'rgba(255, 255, 255, 0.2)',
  },
};

export const gold = {
  light: '#FCE7A2',
  base: '#E8B93E',
  deep: '#A66F12',
  ink: '#3A2600',
  cream: '#FFF6DE',
  night: '#141A33',
  black: '#080B16',
  foil: 'linear-gradient(135deg, #FCE7A2 0%, #E8B93E 30%, #A66F12 55%, #F5D27A 75%, #C68B1C 100%)',
  glow: 'rgba(232, 185, 62, 0.35)',
  sheen: 'rgba(255, 236, 170, 0.45)',
};

export const legColors = ['#2A5CF2', '#FFB020', '#FF6FA8', '#1FC8A0', '#8B5CF6', '#FF7A45'] as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

const rounded = Platform.select({ ios: 'ui-rounded', default: undefined });

const scale = Platform.select({
  ios: {
    display: [34, 41],
    title: [22, 28],
    headline: [17, 22],
    body: [17, 22],
    callout: [15, 20],
    caption: [13, 18],
  },
  default: {
    display: [32, 40],
    title: [22, 28],
    headline: [16, 24],
    body: [16, 24],
    callout: [14, 20],
    caption: [12, 16],
  },
});

const size = (name: keyof typeof scale) => ({ fontSize: scale[name][0], lineHeight: scale[name][1] });

export const type = {
  display: { ...size('display'), fontWeight: '800', fontFamily: rounded },
  title: { ...size('title'), fontWeight: '700', fontFamily: rounded },
  headline: { ...size('headline'), fontWeight: '600' },
  body: { ...size('body'), fontWeight: '400' },
  callout: { ...size('callout'), fontWeight: '400' },
  caption: { ...size('caption'), fontWeight: '500' },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof type;

export const shadow = {
  card: '0 1px 3px rgba(15, 27, 61, 0.06)',
  raised: '0 1px 3px rgba(15, 27, 61, 0.12)',
  sheet: '0 -4px 24px rgba(15, 27, 61, 0.10)',
} as const;

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

export const touch = 44;

export const dokaColors = {
  light: '#6A9BFF',
  base: '#2A5CF2',
  deep: '#1F45C9',
  belly: '#DDE8FF',
  wing: '#A9C4FF',
  ink: '#0F1B3D',
  cheek: '#FF9EC4',
  sun: '#FFC83D',
  pack: '#FF7A45',
  packDeep: '#E8622E',
  white: '#FFFFFF',
} as const;
