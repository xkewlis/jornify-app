import { getApp, getApps, initializeApp } from 'firebase/app';
import { browserLocalPersistence, browserPopupRedirectResolver, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth';

import { env } from '@/shared/config/env';

// Web: la sesión vive en IndexedDB (o localStorage si no está disponible).
// initializeAuth no incluye el manejo de popup/redirect por defecto (getAuth sí): sin él, signInWithPopup falla con auth/argument-error.
const app = getApps().length > 0 ? getApp() : initializeApp(env.firebase);

export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});
