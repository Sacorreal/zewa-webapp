import { ApiError } from "./api-error";

/**
 * Lectura que devuelve `null` si el recurso no existe (la página muestra 404).
 * `statuses` admite otros códigos que significan «no hay nada que mostrar».
 */
export async function orNotFound<T>(
  read: () => Promise<T>,
  statuses: readonly number[] = [404],
): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof ApiError && statuses.includes(error.status ?? 0)) return null;
    throw error;
  }
}
