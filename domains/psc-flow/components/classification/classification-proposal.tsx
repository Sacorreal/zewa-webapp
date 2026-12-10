import { StatusPill } from "@/components/shared/status-pill";
import { CitationList } from "@/domains/fine-schedules/components/citation-list";
import { formatDateTime } from "@/lib/format";
import { CLASSIFICATION_OUTCOME_LABELS } from "../../content/psc-classification-labels";
import type { FineClassification, FineSuggestion } from "../../types/psc-classification.types";
import { FineCalculationSummary } from "./fine-calculation-summary";

/**
 * Propuesta del agente (paso 5.2): conducta con explicación y citas,
 * agravantes y atenuantes con las pruebas que los acreditan, alternativas y
 * montos sugeridos. Sin clasificación, el motivo y lo que falta.
 */
export function ClassificationProposal({ classification }: { classification: FineClassification }) {
  const { result } = classification;
  if (!result) return null;
  const nameOf = (key: string | null) =>
    result.suggestions.find(({ conductKey }) => conductKey === key)?.conductName ?? key ?? "—";
  const proposed = result.suggestions.find(({ kind }) => kind === "PROPOSED");
  const alternatives = result.suggestions.filter(({ kind }) => kind === "ALTERNATIVE");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill
          label={CLASSIFICATION_OUTCOME_LABELS[result.outcome]}
          tone={result.outcome === "CLASSIFIED" ? "success" : "warning"}
        />
        {result.outcome === "CLASSIFIED" && <span className="font-semibold text-navy">{nameOf(result.conductKey)}</span>}
        <span className="text-xs text-ink-soft">{formatDateTime(classification.completedAt)}</span>
      </div>
      <p className="whitespace-pre-line text-sm text-ink-soft">{result.explanation}</p>
      <CitationList citations={result.citations} />

      {result.modifiers.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Agravantes y atenuantes</span>
          <ul className="flex flex-col gap-1 text-sm text-navy">
            {result.modifiers.map(({ key, evidenceLabels, explanation }) => (
              <li key={key}>
                <span className="font-medium">{key}</span> — {explanation}
                {evidenceLabels.length > 0 && (
                  <span className="text-xs text-ink-soft"> (pruebas {evidenceLabels.join(", ")})</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {[...result.issues.map(({ description }) => description), ...result.adjustments].length > 0 && (
        <ul className="list-disc rounded-md bg-warning-soft px-8 py-3 text-xs text-warning-ink">
          {result.issues.map(({ kind, description }) => (
            <li key={`${kind}-${description}`}>{description}</li>
          ))}
          {result.adjustments.map((adjustment) => (
            <li key={adjustment}>{adjustment}</li>
          ))}
        </ul>
      )}

      {proposed && <FineCalculationSummary evaluation={proposed} />}

      {result.alternatives.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Alternativas consideradas</span>
          {result.alternatives.map(({ conductKey, difference }) => (
            <AlternativeItem
              key={conductKey}
              name={nameOf(conductKey)}
              difference={difference}
              suggestion={alternatives.find((item) => item.conductKey === conductKey)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AlternativeItem({
  name,
  difference,
  suggestion,
}: {
  name: string;
  difference: string;
  suggestion: FineSuggestion | undefined;
}) {
  return (
    <details className="rounded-md border border-line px-4 py-2 text-sm">
      <summary className="cursor-pointer font-medium text-navy">{name}</summary>
      <p className="mt-1 text-ink-soft">{difference}</p>
      {suggestion && (
        <div className="mt-2">
          <FineCalculationSummary evaluation={suggestion} label="Resultado si se eligiera" />
        </div>
      )}
    </details>
  );
}
