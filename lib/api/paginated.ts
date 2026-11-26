import { z } from "zod";

/** Página de un listado de zewa-api (`{ items, total, page, pageSize }`). */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Paginación leída desde la URL (valores inválidos caen al defecto). */
export const paginationQueryShape = (defaultPageSize = 20) => ({
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(100).catch(defaultPageSize),
});
