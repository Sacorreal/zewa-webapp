import { z } from "zod";

/** Espejo de `REASON_MAX_LENGTH` de zewa-api (motivo de una revocación, cancelación o cambio de estado). */
export const REASON_MAX_LENGTH = 500;

/** Motivo obligatorio de una acción auditada (lo pide `ReasonDialog`). */
export const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Indica el motivo.")
    .max(REASON_MAX_LENGTH, `Máximo ${REASON_MAX_LENGTH} caracteres.`),
});

export type ReasonInput = z.infer<typeof reasonSchema>;
