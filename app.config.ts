import type { ConfigContext, ExpoConfig } from 'expo/config';

// Esquema de URL inverso del client ID de iOS (com.googleusercontent.apps.xxx). Solo hace falta para el build de iOS.
const googleIosUrlScheme = process.env.GOOGLE_IOS_URL_SCHEME ?? 'com.googleusercontent.apps.replace-me';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Jornify',
  slug: 'jornify',
  scheme: 'jornify',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.jornify.app',
    supportsTablet: false,
  },
  android: {
    package: 'com.jornify.app',
    adaptiveIcon: {
      backgroundColor: '#E5574C',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: true,
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
    name: 'Jornify',
    shortName: 'Jornify',
    themeColor: '#E5574C',
    backgroundColor: '#FFFFFF',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-system-ui',
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 120, backgroundColor: '#FFFFFF', dark: { backgroundColor: '#0F0F11' } }],
    ['@react-native-google-signin/google-signin', { iosUrlScheme: googleIosUrlScheme }],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
