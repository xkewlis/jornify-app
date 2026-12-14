import { FirebaseError } from 'firebase/app';
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect } from 'firebase/auth';

import { auth } from '@/shared/firebase/firebase';

export type SignInResult = 'signed-in' | 'cancelled';

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

// Web: ventana emergente de Google; si el navegador la bloquea, se usa la redirección.
export async function signInWithGoogle(): Promise<SignInResult> {
  try {
    await signInWithPopup(auth, provider);
    return 'signed-in';
  } catch (error) {
    if (error instanceof FirebaseError) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') return 'cancelled';
      if (error.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, provider);
        return 'signed-in';
      }
    }
    throw error;
  }
}
