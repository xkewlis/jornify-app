import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { signOut as firebaseSignOut } from 'firebase/auth';

import { auth } from '@/shared/firebase/firebase';

/** Cierra la sesión de Firebase y la de Google, para poder elegir otra cuenta al volver a entrar. */
export async function signOut(): Promise<void> {
  await Promise.allSettled([GoogleSignin.signOut()]);
  await firebaseSignOut(auth);
}
