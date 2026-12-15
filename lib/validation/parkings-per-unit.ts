import { z } from "zod";

/** Espejo de `PARKINGS_PER_UNIT` de zewa-api: máximo de parqueaderos privados por unidad. */
export const PARKINGS_PER_UNIT = { min: 0, max: 10, default: 1 } as const;

const RANGE_MESSAGE = `Indica un número entero entre ${PARKINGS_PER_UNIT.min} y ${PARKINGS_PER_UNIT.max}.`;

/** Valor del `<input type="number">` (texto); zewa-api lo vuelve a validar. */
export const parkingsPerUnitField = z
  .string()
  .trim()
  .regex(/^\d{1,2}$/, RANGE_MESSAGE)
  .refine((value) => Number(value) <= PARKINGS_PER_UNIT.max, RANGE_MESSAGE);
