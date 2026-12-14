import { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

import { env } from '@/shared/config/env';
import { auth } from '@/shared/firebase/firebase';

export type SignInResult = 'signed-in' | 'cancelled';

let configured = false;

// Nativo: Google Sign-In entrega un ID token de Google y Firebase lo cambia por su propia sesión.
export async function signInWithGoogle(): Promise<SignInResult> {
  if (!env.googleWebClientId) throw new Error('Falta EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID para entrar con Google en el celular.');
  if (!configured) {
    GoogleSignin.configure({ webClientId: env.googleWebClientId, iosClientId: env.googleIosClientId });
    configured = true;
  }

  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return 'cancelled';

    const { idToken } = response.data;
    if (!idToken) throw new Error('Google no devolvió un ID token. Revisa EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.');

    await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
    return 'signed-in';
  } catch (error) {
    if (isErrorWithCode(error) && (error.code === statusCodes.SIGN_IN_CANCELLED || error.code === statusCodes.IN_PROGRESS)) {
      return 'cancelled';
    }
    throw error;
  }
}
