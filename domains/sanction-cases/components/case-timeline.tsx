import { SectionHeader } from "@/components/layout/section-header";
import { SANCTION_STATUS_LABELS } from "@/domains/sanction-processes/content/sanction-labels";
import { formatDateTime } from "@/lib/format";
import type { SanctionCase } from "../types/sanction-case.types";

/** Lo que el paso a paso necesita: el estado actual, la apertura y los cambios de estado. */
export type CaseTimelineSource = Pick<SanctionCase, "history"> & {
  process: Pick<SanctionCase["process"], "status" | "createdAt">;
};

/** Paso a paso del expediente: cada cambio de estado con su fecha y motivo. */
export function CaseTimeline({ sanctionCase }: { sanctionCase: CaseTimelineSource }) {
  const { process, history } = sanctionCase;
  const steps = [
    { status: history[0]?.fromStatus ?? process.status, at: process.createdAt, reason: "Apertura del expediente" },
    ...history.map(({ toStatus, createdAt, reason, actorUserId }) => ({
      status: toStatus,
      at: createdAt,
      reason: reason ?? (actorUserId ? null : "Automático (plazo o notificación)"),
    })),
  ];
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader title="Paso a paso" description="Historial de estados del expediente." />
      <ol className="flex flex-col gap-3 border-l border-line pl-4">
        {steps.map((step, index) => (
          <li key={`${step.status}-${index}`} className="relative text-sm">
            <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-petrol" aria-hidden="true" />
            <p className="font-medium text-navy">{SANCTION_STATUS_LABELS[step.status].label}</p>
            <p className="text-xs text-ink-soft">
              {formatDateTime(step.at)}
              {step.reason && ` · ${step.reason}`}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
