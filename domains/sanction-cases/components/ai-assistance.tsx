"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { useDefenseAnalysis } from "../hooks/use-sanction-case.hooks";
import type { DefenseAnalysis, DefenseOutcome, DefenseStage } from "../types/sanction-case.types";

const OUTCOME_LABELS: Record<DefenseOutcome, string> = {
  RECOMMEND_SANCTION: "Sugiere imponer la sanción",
  NOT_RECOMMEND_SANCTION: "Sugiere no imponer la sanción",
  INCONCLUSIVE: "No concluyente: revise las observaciones",
};

/**
 * «Solicitar Asistencia IA»: concepto sugerido sobre los descargos o el
 * recurso. Es una ayuda; el Consejo decide y puede copiarlo y editarlo.
 */
export function AiAssistance({
  processId,
  stage,
  onUse,
}: {
  processId: string;
  stage: DefenseStage;
  onUse: (analysis: DefenseAnalysis) => void;
}) {
  const { analysis, request } = useDefenseAnalysis(processId, stage);
  const running = analysis?.status === "RUNNING" || request.isPending;

  return (
    <div className="flex flex-col gap-3 rounded-md border border-dashed border-petrol/40 bg-sage/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-medium text-navy">
          <Sparkles className="size-4 text-petrol" aria-hidden="true" />
          Asistencia IA
        </p>
        <Button type="button" variant="outline" size="sm" disabled={running} onClick={() => request.mutate()}>
          {running ? "Analizando…" : analysis ? "Solicitar de nuevo" : "Solicitar Asistencia IA"}
        </Button>
      </div>
      {analysis?.status === "FAILED" && (
        <p className="text-sm text-destructive">{analysis.failureReason ?? "El análisis no terminó."}</p>
      )}
      {analysis?.status === "COMPLETED" && (
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-medium text-navy">
            {analysis.outcome ? OUTCOME_LABELS[analysis.outcome] : "Concepto sugerido"}
            <span className="ml-2 text-xs font-normal text-ink-soft">{formatDateTime(analysis.requestedAt)}</span>
          </p>
          {analysis.analysis && <p className="whitespace-pre-line text-ink-soft">{analysis.analysis}</p>}
          {analysis.citations && analysis.citations.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-ink-soft">
              {analysis.citations.map((citation, index) => (
                <li key={index}>
                  {citation.documentName}: «{citation.quote}»
                </li>
              ))}
            </ul>
          )}
          {analysis.currentComment && (
            <Button type="button" size="sm" className="w-fit" onClick={() => onUse(analysis)}>
              Usar como concepto
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
