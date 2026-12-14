import { z } from "zod";
import { COMMITTEE_OUTCOMES } from "../types/psc-conciliation.types";

/** Espejo de `CONCILIATION_LIMITS` de zewa-api. */
export const CONCILIATION_LIMITS = {
  place: 300,
  commitment: 1_000,
  commitments: 20,
  waiverReason: 2_000,
} as const;

const CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Programación de la audiencia; el API valida además que sea antes de la fecha límite. */
export const conciliationHearingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indica la fecha de la audiencia."),
  time: z.string().regex(CLOCK_TIME, "Indica la hora de la audiencia."),
  place: z
    .string()
    .trim()
    .min(1, "Indica el lugar o el enlace de la reunión.")
    .max(CONCILIATION_LIMITS.place, `El lugar admite hasta ${CONCILIATION_LIMITS.place} caracteres.`),
});
export type ConciliationHearingInput = z.input<typeof conciliationHearingSchema>;

/** Resultado del comité: el acta (o el escrito de renuncia) es obligatoria y solo el acuerdo lleva compromisos. */
export const conciliationOutcomeSchema = z
  .object({
    outcome: z.enum(COMMITTEE_OUTCOMES, { message: "Indica el resultado." }),
    recordAttachmentId: z.uuid({ message: "Adjunta el acta de la audiencia o el escrito de renuncia." }),
    commitments: z
      .array(
        z
          .string()
          .trim()
          .max(
            CONCILIATION_LIMITS.commitment,
            `Cada compromiso admite hasta ${CONCILIATION_LIMITS.commitment} caracteres.`,
          ),
      )
      .max(CONCILIATION_LIMITS.commitments),
  })
  .transform((values) => ({ ...values, commitments: values.commitments.filter(Boolean) }))
  .superRefine((values, context) => {
    if (values.outcome === "AGREEMENT" && values.commitments.length === 0) {
      context.addIssue({ code: "custom", path: ["commitments"], message: "Registra los compromisos del acuerdo." });
    }
    if (values.outcome !== "AGREEMENT" && values.commitments.length > 0) {
      context.addIssue({ code: "custom", path: ["commitments"], message: "Solo un acuerdo lleva compromisos." });
    }
  });
export type ConciliationOutcomeInput = z.input<typeof conciliationOutcomeSchema>;

export const conciliationWaiverSchema = z.object({
  token: z.string().min(1).max(200),
  reason: z
    .string()
    .trim()
    .max(CONCILIATION_LIMITS.waiverReason, `El motivo admite hasta ${CONCILIATION_LIMITS.waiverReason} caracteres.`)
    .transform((value) => value || null),
});
