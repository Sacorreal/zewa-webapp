import { z } from "zod";
import type { ClassificationResult, ClassificationSelection } from "../types/psc-classification.types";

/** Espejo de `FINE_TEXT_LIMITS.justification` de zewa-api. */
export const JUSTIFICATION_MAX_LENGTH = 5_000;

const sameKeys = (left: readonly string[], right: readonly string[]) =>
  left.length === right.length && left.every((key) => right.includes(key));

/**
 * Misma regla que zewa-api: hace falta justificación si no hay propuesta del
 * agente, si quedó sin clasificar o si la conducta o los modificadores cambian.
 */
export function departsFromProposal(
  result: ClassificationResult | null,
  { conductKey, modifierKeys }: Pick<ClassificationSelection, "conductKey" | "modifierKeys">,
): boolean {
  return (
    !result ||
    result.outcome !== "CLASSIFIED" ||
    result.conductKey !== conductKey ||
    !sameKeys(
      modifierKeys,
      result.modifiers.map(({ key }) => key),
    )
  );
}

export const confirmClassificationSchema = z.object({
  classificationId: z.uuid().nullable(),
  conductKey: z.string().min(1, "Elige una conducta del catálogo."),
  modifierKeys: z.array(z.string()),
  justification: z
    .string()
    .trim()
    .max(JUSTIFICATION_MAX_LENGTH, `La justificación admite hasta ${JUSTIFICATION_MAX_LENGTH} caracteres.`),
});
export type ConfirmClassificationInput = z.input<typeof confirmClassificationSchema>;

/** Valida el formulario con la propuesta del agente (`null` si es manual). */
export const confirmClassificationFormSchema = (result: ClassificationResult | null) =>
  confirmClassificationSchema.refine((values) => !departsFromProposal(result, values) || values.justification, {
    path: ["justification"],
    message: "Explica por qué la clasificación se aparta de la propuesta del agente (o por qué se hace sin ella).",
  });

/** Cuerpo de `POST /tenant/psc-cases/:id/classification`. */
export const confirmClassificationBody = ({
  classificationId,
  justification,
  ...selection
}: z.output<typeof confirmClassificationSchema>) => ({
  ...selection,
  ...(classificationId ? { classificationId } : {}),
  ...(justification ? { justification } : {}),
});
