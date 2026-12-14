import { z } from "zod";

/** Espejo de `SANCTION_SCHEDULE_LIMITS` de zewa-api. */
export const SCHEDULE_LIMITS = { min: 1, max: 60 } as const;

const days = z.coerce
  .number({ message: "Escribe un número de días." })
  .int("Debe ser un número entero.")
  .min(SCHEDULE_LIMITS.min, `Mínimo ${SCHEDULE_LIMITS.min} día.`)
  .max(SCHEDULE_LIMITS.max, `Máximo ${SCHEDULE_LIMITS.max} días.`);

export const sanctionScheduleSchema = z.object({
  councilResponseDays: days,
  ipaDefenseDays: days,
  pscDefenseDays: days,
  appealDays: days,
  committeeConciliationDays: days,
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

/** Espejo de `COUNCIL_AUTHORITY_LIMITS` de zewa-api. */
export const COUNCIL_AUTHORITY_LIMITS = { document: 200, article: 40, numeral: 40 } as const;

export const councilAuthoritySchema = z.object({
  document: z
    .string()
    .trim()
    .min(1, "Indica el documento que delega la facultad (p. ej. el reglamento de propiedad horizontal).")
    .max(COUNCIL_AUTHORITY_LIMITS.document, `Máximo ${COUNCIL_AUTHORITY_LIMITS.document} caracteres.`),
  article: z
    .string()
    .trim()
    .min(1, "Indica el artículo que delega la facultad.")
    .max(COUNCIL_AUTHORITY_LIMITS.article, `Máximo ${COUNCIL_AUTHORITY_LIMITS.article} caracteres.`),
  numeral: z
    .string()
    .trim()
    .max(COUNCIL_AUTHORITY_LIMITS.numeral, `Máximo ${COUNCIL_AUTHORITY_LIMITS.numeral} caracteres.`)
    .transform((numeral) => numeral || null),
});
export type CouncilAuthorityInput = z.input<typeof councilAuthoritySchema>;
export type CouncilAuthorityOutput = z.output<typeof councilAuthoritySchema>;

export const conciliationStageSchema = z.object({ enabled: z.boolean() });
