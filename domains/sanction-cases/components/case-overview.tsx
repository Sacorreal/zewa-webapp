import { CalendarClock } from "lucide-react";
import { Fact } from "@/components/shared/fact";
import { StatusPill } from "@/components/shared/status-pill";
import { SANCTION_STATUS_LABELS, sanctionTypeLabel } from "@/domains/sanction-processes/content/sanction-labels";
import { formatMonthlyFee } from "@/domains/properties/content/property-labels";
import { formatCalendarDate } from "@/lib/format";
import { RESPONDENT_CAPACITY_LABELS } from "../content/sanction-case-labels";
import type { CaseTimer, SanctionCase } from "../types/sanction-case.types";

/** Temporizador: cuánto falta para que el expediente avance por sí solo. */
export function CaseTimerCard({ timer }: { timer: CaseTimer }) {
  const overdue = timer.businessDaysLeft < 0;
  return (
    <div className="flex items-start gap-3 rounded-card border border-line bg-white p-4 shadow-card">
      <CalendarClock className="mt-0.5 size-5 text-petrol" aria-hidden="true" />
      <div className="flex flex-col gap-0.5 text-sm">
        <p className="font-medium text-navy">{timer.label}</p>
        <p className="text-ink-soft">
          Vence el {formatCalendarDate(timer.deadline)} ·{" "}
          {overdue
            ? "plazo vencido, se aplicará en minutos"
            : `${timer.businessDaysLeft} ${timer.businessDaysLeft === 1 ? "día hábil" : "días hábiles"}`}
        </p>
        <p className="text-xs text-ink-soft">
          Al vencer pasa a «{SANCTION_STATUS_LABELS[timer.nextStatus].label}».
        </p>
      </div>
    </div>
  );
}

/** Datos fijados al abrir el expediente y fechas del catálogo. */
export function CaseFacts({ sanctionCase }: { sanctionCase: SanctionCase }) {
  const { process, caseFile, assessment } = sanctionCase;
  const dates: [string, string | null][] = [
    ["Fecha de la asamblea", caseFile.assemblyDate],
    ["Notificación de la citación", caseFile.summonsNotifiedOn],
    ["Fecha límite de descargos", caseFile.defenseDeadline],
    ["Plazo del Consejo (descargos)", caseFile.councilDefenseResponseDeadline],
    ["Expedición de la resolución", caseFile.resolutionIssuedOn],
    ["Notificación de la resolución", caseFile.resolutionNotifiedOn],
    ["Fecha límite de reposición", caseFile.appealDeadline],
    ["Plazo del Consejo (reposición)", caseFile.councilResponseDeadline],
    ["Vencimiento de impugnación judicial", caseFile.judicialDeadline],
    ["Fecha de cargue contable", caseFile.accountingChargeOn],
    ["Inicio de la medida", caseFile.measureStartsOn],
    ["Fin de la medida", caseFile.measureEndsOn],
  ];
  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Tipo">{sanctionTypeLabel(process.type)}</Fact>
        <Fact label="Unidad">{caseFile.unitLocation}</Fact>
        <Fact label={RESPONDENT_CAPACITY_LABELS[caseFile.respondentCapacity]}>
          {caseFile.respondents.map(({ name }) => name).join(", ") || "—"}
        </Fact>
        {caseFile.respondentCapacity === "LESSEE" && (
          <Fact label="Propietario(s), con copia informativa">{caseFile.ownerNames || "—"}</Fact>
        )}
        <Fact label="Estado">
          <StatusPill {...SANCTION_STATUS_LABELS[process.status]} />
        </Fact>
        <Fact label="Resolución">{caseFile.resolutionNumber ?? "—"}</Fact>
        {assessment?.measure ? (
          <Fact label="Sanción (no pecuniaria)">{assessment.measure.description}</Fact>
        ) : (
          <>
            <Fact label="Valor de la sanción">
              {assessment?.amount != null ? formatMonthlyFee(assessment.amount) : "—"}
            </Fact>
            <Fact label="Equivalencia">{assessment?.equivalence ?? "—"}</Fact>
          </>
        )}
        <Fact label="Soporte contable">{caseFile.accountingVoucher ?? "—"}</Fact>
      </div>
      <Fact label="Motivo">{caseFile.reason}</Fact>
      {assessment && <Fact label="Fundamento de la tasación">{assessment.basis}</Fact>}
      {caseFile.appealOutcome && <Fact label="Trámite de recursos">{caseFile.appealOutcome}</Fact>}
      {caseFile.measureRecordedByName && (
        <Fact label="Aplicación de la medida registrada por">{caseFile.measureRecordedByName}</Fact>
      )}
      <dl className="grid gap-x-6 gap-y-2 border-t border-line pt-4 text-sm sm:grid-cols-2">
        {dates
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-ink-soft">{label}</dt>
              <dd className="font-medium text-navy tabular-nums">{formatCalendarDate(value)}</dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
