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

export const legColors = ['#2A5CF2', '#FFB020', '#FF6FA8', '#1FC8A0', '#8B5CF6', '#FF7A45'];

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

export const type = {
  display: { fontSize: 34, lineHeight: 41, fontWeight: '800', fontFamily: rounded },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', fontFamily: rounded },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400' },
  callout: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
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
  white: '#FFFFFF',
} as const;
