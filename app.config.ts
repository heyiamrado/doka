import type { ConfigContext, ExpoConfig } from 'expo/config';

const BRAND_SURFACE = '#EAF1FF';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'DokaTrip',
  slug: 'trip-with-doka',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'tripwithdoka',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.tripwithdoka.app',
    supportsTablet: false,
  },
  android: {
    package: 'com.tripwithdoka.app',
    adaptiveIcon: {
      backgroundColor: BRAND_SURFACE,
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
        backgroundColor: BRAND_SURFACE,
        image: './assets/images/splash-icon.png',
        imageWidth: 160,
      },
    ],
    'expo-sqlite',
    'expo-secure-store',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Doka uses your location to show places near you, check you in and draw the route you walk.',
        locationAlwaysAndWhenInUsePermission:
          'With nearby stop alerts on, Doka lets you know when you reach one of today’s stops, even when the app is closed.',
        isAndroidBackgroundLocationEnabled: true,
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/images/notification-icon.png',
        color: '#2A5CF2',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Doka uses the camera to scan trip invite QR codes.',
        recordAudioAndroid: false,
      },
    ],
    'expo-dev-client',
    '@maplibre/maplibre-react-native',
    [
      'expo-share-intent',
      {
        iosActivationRules: {
          NSExtensionActivationSupportsImageWithMaxCount: 1,
          NSExtensionActivationSupportsWebURLWithMaxCount: 1,
          NSExtensionActivationSupportsText: true,
        },
        androidIntentFilters: ['image/*', 'text/*'],
      },
    ],
  ],
  owner: 'heyiamrado',
  extra: {
    eas: { projectId: 'f2db73ed-f8fa-418f-a23a-0272213bb2aa' },
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
