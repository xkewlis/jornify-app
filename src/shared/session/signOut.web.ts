import { signOut as firebaseSignOut } from 'firebase/auth';

import { auth } from '@/shared/firebase/firebase';

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}
