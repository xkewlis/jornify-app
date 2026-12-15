import { z } from 'zod';

// Expo solo inyecta las EXPO_PUBLIC_* leídas con punto (process.env.EXPO_PUBLIC_X), nunca desestructuradas.
const schema = z.object({
  apiUrl: z.url(),
  firebase: z.object({
    apiKey: z.string().min(1),
    authDomain: z.string().min(1),
    projectId: z.string().min(1),
    appId: z.string().min(1),
  }),
  // Solo lo usa el login nativo (Android/iOS); la web entra con el popup de Firebase.
  googleWebClientId: z.string().optional(),
  googleIosClientId: z.string().optional(),
});

const parsed = schema.safeParse({
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
  firebase: {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  },
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
});

if (!parsed.success) {
  const fields = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
  throw new Error(`Faltan o son inválidas las variables EXPO_PUBLIC_* (${fields}). Revisa .env o las variables del build.`);
}

export const env = parsed.data;
