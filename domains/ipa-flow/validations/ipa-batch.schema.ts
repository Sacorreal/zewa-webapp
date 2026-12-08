import { z } from "zod";

export const REASON_MAX_LENGTH = 2_000;

export const ipaIdSchema = z.uuid();

export const reasonSchema = z
  .string()
  .trim()
  .min(1, "Escribe el motivo del proceso.")
  .max(REASON_MAX_LENGTH, `El motivo admite hasta ${REASON_MAX_LENGTH} caracteres.`);

export const ipaBatchItemSchema = z.object({
  propertyId: z.uuid({ message: "Elige la unidad." }),
  reason: reasonSchema,
});
export type IpaBatchItemInput = z.infer<typeof ipaBatchItemSchema>;

export const createIpaBatchSchema = z.object({ assemblyId: z.uuid({ message: "Elige la asamblea." }) });
