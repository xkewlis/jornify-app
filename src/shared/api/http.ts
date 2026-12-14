import type { z } from 'zod';

import { env } from '@/shared/config/env';
import { auth } from '@/shared/firebase/firebase';

import { ApiError } from './apiError';

type RequestOptions<TSchema extends z.ZodType> = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | undefined>;
  schema: TSchema;
  signal?: AbortSignal;
};

const messageOf = (payload: unknown, fallback: string): string => {
  if (payload && typeof payload === 'object') {
    const { message, error } = payload as { message?: unknown; error?: unknown };
    if (Array.isArray(message)) return message.join('\n');
    if (typeof message === 'string') return message;
    if (typeof error === 'string') return error;
  }
  return fallback;
};

/** Llama a la API con el ID token de Firebase y valida la respuesta con su schema. */
export async function request<TSchema extends z.ZodType>(path: string, options: RequestOptions<TSchema>): Promise<z.infer<TSchema>> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new ApiError(401, 'Tu sesión terminó. Vuelve a iniciar sesión.');

  const url = new URL(`${env.apiUrl}${path}`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers: {
      authorization: `Bearer ${token}`,
      ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, messageOf(payload, 'No se pudo completar la acción.'));

  return options.schema.parse(payload);
}
