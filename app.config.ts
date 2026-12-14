import type { ConfigContext, ExpoConfig } from 'expo/config';

const BRAND_PRIMARY = '#0E7C86';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Trip Planner',
  slug: 'trip-planner',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'tripplanner',
  userInterfaceStyle: 'automatic',
  ios: {
    icon: './assets/expo.icon',
    bundleIdentifier: 'com.tripplanner.app',
    supportsTablet: false,
  },
  android: {
    package: 'com.tripplanner.app',
    adaptiveIcon: {
      backgroundColor: BRAND_PRIMARY,
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: BRAND_PRIMARY,
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    'expo-sqlite',
    'expo-secure-store',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
