import { z } from "zod";

/** Espejo de `SANCTION_SCHEDULE_LIMITS` y `MIN_BUSINESS_DAYS_IN_MONTH` de zewa-api. */
export const SCHEDULE_LIMITS = { min: 1, max: 60 } as const;
export const MIN_BUSINESS_DAYS_IN_MONTH = 18;

const days = z.coerce
  .number({ message: "Escribe un número de días." })
  .int("Debe ser un número entero.")
  .min(SCHEDULE_LIMITS.min, `Mínimo ${SCHEDULE_LIMITS.min} día.`)
  .max(SCHEDULE_LIMITS.max, `Máximo ${SCHEDULE_LIMITS.max} días.`);

export const sanctionScheduleSchema = z
  .object({
    councilResponseDays: days,
    judicialMarginDays: days,
    ipaDefenseDays: days,
    pscDefenseDays: days,
    appealDays: days,
    committeeConciliationDays: days,
  })
  .refine(({ appealDays, judicialMarginDays }) => appealDays + judicialMarginDays < MIN_BUSINESS_DAYS_IN_MONTH, {
    path: ["judicialMarginDays"],
    message: `La reposición más el margen judicial deben sumar menos de ${MIN_BUSINESS_DAYS_IN_MONTH} días hábiles (un mes tiene como mínimo ${MIN_BUSINESS_DAYS_IN_MONTH}).`,
  });
export type SanctionScheduleInput = z.input<typeof sanctionScheduleSchema>;
export type SanctionScheduleOutput = z.output<typeof sanctionScheduleSchema>;

/** Espejo de `IPA_FINE_LIMITS` de zewa-api. */
export const IPA_FINE_LIMITS = {
  INSTALLMENTS: { min: 1, max: 2 },
  PERCENT: { min: 1, max: 200 },
  basis: 500,
} as const;

export const ipaFineSettingSchema = z
  .object({
    unit: z.enum(["INSTALLMENTS", "PERCENT"], { message: "Elige cuotas o porcentaje." }),
    value: z.coerce.number({ message: "Escribe el valor." }).int("Debe ser un número entero."),
    basis: z
      .string()
      .trim()
      .min(1, "Registra el fundamento: documento, artículo y numeral que establece el valor.")
      .max(IPA_FINE_LIMITS.basis, `Máximo ${IPA_FINE_LIMITS.basis} caracteres.`),
  })
  .superRefine(({ unit, value }, context) => {
    const { min, max } = IPA_FINE_LIMITS[unit];
    if (value < min || value > max) {
      context.addIssue({
        code: "custom",
        path: ["value"],
        message:
          unit === "INSTALLMENTS"
            ? `El número de cuotas debe estar entre ${min} y ${max}.`
            : `El porcentaje debe estar entre ${min} % y ${max} %.`,
      });
    }
  });
export type IpaFineSettingInput = z.input<typeof ipaFineSettingSchema>;
export type IpaFineSettingOutput = z.output<typeof ipaFineSettingSchema>;
