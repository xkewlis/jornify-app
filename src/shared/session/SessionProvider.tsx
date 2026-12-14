import { onIdTokenChanged, type User } from 'firebase/auth';
import { createContext, type ReactNode, use, useEffect, useState } from 'react';

import { queryClient } from '@/shared/api/queryClient';
import { auth } from '@/shared/firebase/firebase';

type Session = {
  user: User | null;
  /** true hasta que Firebase restaura (o descarta) la sesión guardada. */
  initializing: boolean;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ user: auth.currentUser, initializing: true });

  useEffect(
    () =>
      onIdTokenChanged(auth, (user) => {
        // Al cambiar de cuenta no deben quedar datos de la anterior en caché.
        setSession((previous) => {
          if (previous.user?.uid !== user?.uid) queryClient.clear();
          return { user, initializing: false };
        });
      }),
    [],
  );

  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession must be used inside <SessionProvider>');
  return session;
}
