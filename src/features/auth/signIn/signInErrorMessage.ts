import { FirebaseError } from 'firebase/app';

const MESSAGES: Record<string, string> = {
  'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase. Agrégalo en Authentication → Configuración → Dominios autorizados.',
  'auth/operation-not-allowed': 'El acceso con Google no está activado en Firebase (Authentication → Método de acceso).',
  'auth/invalid-api-key': 'La API key de Firebase no es válida. Revisa EXPO_PUBLIC_FIREBASE_API_KEY.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'La API key de Firebase no es válida. Revisa EXPO_PUBLIC_FIREBASE_API_KEY.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes.',
  'auth/web-storage-unsupported': 'El navegador bloquea el almacenamiento. Desactiva el modo privado o el bloqueo de cookies.',
};

/** Traduce el error de Firebase/Google; en desarrollo agrega el código para diagnosticar. */
export function signInErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    const message = MESSAGES[error.code] ?? 'No se pudo iniciar sesión. Inténtalo de nuevo.';
    return __DEV__ ? `${message} (${error.code})` : message;
  }
  const detail = error instanceof Error ? error.message : String(error);
  return __DEV__ ? `No se pudo iniciar sesión: ${detail}` : 'No se pudo iniciar sesión. Inténtalo de nuevo.';
}
