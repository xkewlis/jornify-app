import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

import { env } from '@/shared/config/env';

// Nativo: la sesión de Firebase se guarda en AsyncStorage para sobrevivir al cierre de la app.
const app = getApps().length > 0 ? getApp() : initializeApp(env.firebase);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
