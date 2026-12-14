import { z } from "zod";

/** Mayor consecutivo que se puede configurar (espejo de zewa-api). */
export const MAX_YEARLY_NUMBER = 999_999;

/** «Desde 1» o «desde un número específico» (nunca menor o igual al último asignado). */
export const NUMBERING_MODES = ["FROM_ONE", "CUSTOM"] as const;

const nextNumberField = z
  .number()
  .int("Escribe un número entero.")
  .min(1, "El consecutivo empieza en 1.")
  .max(MAX_YEARLY_NUMBER, `El consecutivo no puede superar ${MAX_YEARLY_NUMBER}.`);

/** Formulario de un consecutivo anual; `lastNumber` es el último asignado este año. */
export const yearlyNumberingSchema = (lastNumber: number) =>
  z
    .object({
      mode: z.enum(NUMBERING_MODES),
      nextNumber: z.coerce
        .number<string>({ message: "Escribe un número entero." })
        .pipe(nextNumberField),
    })
    .transform(({ mode, nextNumber }) => ({ nextNumber: mode === "FROM_ONE" ? 1 : nextNumber }))
    .refine(({ nextNumber }) => nextNumber > lastNumber, {
      message: `Ya se asignó el consecutivo ${lastNumber}: el próximo debe ser mayor.`,
      path: ["nextNumber"],
    });

/** Lo que viaja a zewa-api. */
export const nextNumberRequestShape = { nextNumber: nextNumberField };
