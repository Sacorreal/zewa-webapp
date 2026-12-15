import { MEASURE_EXECUTION_LABELS, ordinal } from "@/domains/fine-schedules/content/fine-schedule-labels";
import type { FineModifier } from "@/domains/fine-schedules/types/fine-schedule.types";
import { formatMonthlyFee } from "@/domains/properties/content/property-labels";
import type { ClassificationOutcome, FineCalculation } from "../types/psc-classification.types";

export const CLASSIFICATION_OUTCOME_LABELS: Record<ClassificationOutcome, string> = {
  CLASSIFIED: "Conducta propuesta",
  INCONCLUSIVE: "Sin clasificar",
};

const CAP_LABELS = {
  REGULATION: "tope del reglamento",
  LEGAL_PER_FINE: "tope legal por multa (Ley 675, art. 59)",
  LEGAL_SUCCESSIVE: "tope legal de las multas sucesivas (Ley 675, art. 59)",
} as const;

export interface CalculationWording {
  /** «$ 300.000» o «Amonestación escrita»; `null` si está bloqueado. */
  headline: string | null;
  details: string[];
}

/** El cálculo en texto: valor o medida, ocurrencia, antecedentes, modificadores y tope. */
export function calculationWording(calculation: FineCalculation): CalculationWording {
  if (calculation.kind === "BLOCKED") return { headline: null, details: calculation.missing };
  const occurrence = calculation.kind === "ASSESSED" ? calculation.breakdown.occurrence : calculation.occurrence;
  const precedents = calculation.kind === "ASSESSED" ? calculation.breakdown.precedents : calculation.precedents;
  const history = [
    `${ordinal(occurrence)} ocurrencia`,
    precedents.length
      ? `antecedentes en firme: ${precedents.map(({ code }) => code).join(", ")}`
      : "sin antecedentes en firme",
  ].join(" · ");
  if (calculation.kind === "NON_PECUNIARY") {
    const { description, execution } = calculation.measure;
    return {
      headline: description,
      details: [history, `Sanción no pecuniaria · ${MEASURE_EXECUTION_LABELS[execution].toLowerCase()}`],
    };
  }
  const { breakdown } = calculation;
  return {
    headline: formatMonthlyFee(breakdown.amount),
    details: [
      history,
      breakdown.equivalence,
      ...(breakdown.minimumWage
        ? [`SMMLV ${breakdown.minimumWage.year}: ${formatMonthlyFee(breakdown.minimumWage.amount)}`]
        : []),
      ...(breakdown.modifiers.length ? [`Modificadores: ${breakdown.modifiers.map(modifierWording).join(", ")}`] : []),
      ...(breakdown.appliedCap ? [`Limitado por el ${CAP_LABELS[breakdown.appliedCap]}`] : []),
    ],
  };
}

/** «Horario nocturno (+20 %)». */
export const modifierWording = ({ label, kind, percent }: Pick<FineModifier, "label" | "kind" | "percent">) =>
  `${label} (${kind === "AGGRAVATING" ? "+" : "−"}${percent} %)`;
