import { z } from "zod";
import { parsePesos } from "@/lib/validation/pesos";

/** Espejo de `MINIMUM_WAGE_LIMITS` de zewa-api. */
export const MINIMUM_WAGE_LIMITS = { minYear: 2000, maxYear: 2100, amountDigits: 14 } as const;

const YEAR_MESSAGE = `El año debe estar entre ${MINIMUM_WAGE_LIMITS.minYear} y ${MINIMUM_WAGE_LIMITS.maxYear}.`;
const AMOUNT_FORMAT = "Escribe el salario en pesos, sin decimales (p. ej. 1.750.905).";

export const minimumWageYearSchema = z.coerce
  .number({ message: YEAR_MESSAGE })
  .int(YEAR_MESSAGE)
  .min(MINIMUM_WAGE_LIMITS.minYear, YEAR_MESSAGE)
  .max(MINIMUM_WAGE_LIMITS.maxYear, YEAR_MESSAGE);

export const minimumWageSchema = z.object({
  year: minimumWageYearSchema,
  amount: z
    .union([z.string(), z.number()])
    .transform(parsePesos)
    .pipe(
      z
        .number({ message: AMOUNT_FORMAT })
        .int(AMOUNT_FORMAT)
        .positive("El salario mínimo debe ser mayor que cero.")
        .max(10 ** MINIMUM_WAGE_LIMITS.amountDigits - 1, "El valor es demasiado alto."),
    ),
});

export type MinimumWageInput = z.input<typeof minimumWageSchema>;
export type MinimumWageValues = z.output<typeof minimumWageSchema>;
