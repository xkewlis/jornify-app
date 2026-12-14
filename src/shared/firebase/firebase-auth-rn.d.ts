import type { Persistence, ReactNativeAsyncStorage } from 'firebase/auth';

// En React Native, Metro resuelve @firebase/auth con su build "react-native", que exporta getReactNativePersistence.
// Los tipos públicos de firebase/auth no la declaran, así que se agrega aquí.
declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
