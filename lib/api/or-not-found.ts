import { ApiError } from "./api-error";

/** Lectura que devuelve `null` si el recurso no existe (la página muestra 404). */
export async function orNotFound<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
