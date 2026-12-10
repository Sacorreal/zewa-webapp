import { CitationList } from "@/domains/fine-schedules/components/citation-list";
import { calculationWording } from "../../content/psc-classification-labels";
import type { ConductEvaluation } from "../../types/psc-classification.types";

/**
 * Resultado de una conducta: valor o medida sugeridos y la decisión de
 * conciliación (CA-24). Es una referencia: el valor se fija tras la confirmación.
 */
export function FineCalculationSummary({
  evaluation,
  label = "Monto sugerido — pendiente de confirmación del Consejo",
}: {
  evaluation: ConductEvaluation;
  label?: string;
}) {
  const { headline, details } = calculationWording(evaluation.calculation);
  const { conciliation } = evaluation;
  return (
    <div className="flex flex-col gap-3 rounded-md border border-line bg-subtle p-4 text-sm">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</span>
        {headline ? (
          <span className="text-base font-semibold text-navy">{headline}</span>
        ) : (
          <span className="font-medium text-destructive">No se puede calcular</span>
        )}
        <ul className="flex flex-col gap-0.5 text-xs text-ink-soft">
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </div>
      <ConciliationNote conciliation={conciliation} />
    </div>
  );
}

export function ConciliationNote({ conciliation }: { conciliation: ConductEvaluation["conciliation"] }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Conciliación previa</span>
      <span className={conciliation.required ? "font-medium text-warning-ink" : "font-medium text-navy"}>
        {conciliation.required ? "Pasaría por el Comité de Convivencia" : "No se exige"}
      </span>
      <span className="text-xs text-ink-soft">{conciliation.reason}</span>
      <CitationList citations={conciliation.citations} />
    </div>
  );
}
