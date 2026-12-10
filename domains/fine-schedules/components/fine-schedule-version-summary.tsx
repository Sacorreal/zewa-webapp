import { TriangleAlert } from "lucide-react";
import { Fact } from "@/components/shared/fact";
import { formatDateTime } from "@/lib/format";
import { draftFromRule } from "../content/rule-draft";
import type { FineScheduleVersion } from "../types/fine-schedule.types";
import { FineRuleList } from "./fine-rule-list";

/** Datos de una versión confirmada (quién, cuándo, justificación, avisos) y sus reglas. */
export function FineScheduleVersionSummary({ schedule }: { schedule: FineScheduleVersion }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-3">
        <Fact label="Versión">{schedule.version}</Fact>
        <Fact label="Confirmada por">{schedule.confirmedByName ?? "Persona que ya no pertenece al conjunto"}</Fact>
        <Fact label="Fecha">{formatDateTime(schedule.confirmedAt)}</Fact>
        <Fact label="Origen">{schedule.proposalId ? "Propuesta del agente revisada" : "Reglas del administrador"}</Fact>
        {schedule.justification && (
          <div className="sm:col-span-2">
            <Fact label="Justificación">
              <span className="whitespace-pre-line">{schedule.justification}</span>
            </Fact>
          </div>
        )}
      </div>
      <FineScheduleWarnings warnings={schedule.warnings} />
      <FineRuleList rules={schedule.rules.map(draftFromRule)} />
    </div>
  );
}

/** Reglas que superan el tope legal: se confirman, pero al tasar se limitan. */
export function FineScheduleWarnings({ warnings }: { warnings: readonly string[] }) {
  if (!warnings.length) return null;
  return (
    <ul className="flex flex-col gap-1 rounded-card border border-warning-ink/20 bg-warning-soft p-3 text-sm text-warning-ink">
      {warnings.map((warning) => (
        <li key={warning} className="flex items-start gap-2">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {warning}
        </li>
      ))}
    </ul>
  );
}
