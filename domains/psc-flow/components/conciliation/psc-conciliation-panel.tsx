import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { Fact } from "@/components/shared/fact";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate } from "@/lib/format";
import {
  CONCILIATION_OUTCOME_LABELS,
  NO_COMMITTEE_WARNING,
  PENDING_COMMITTEE_LABEL,
} from "../../content/psc-conciliation-labels";
import type { PscConciliation } from "../../types/psc-conciliation.types";
import { ConciliationHearingForm } from "./conciliation-hearing-form";
import { ConciliationOutcomeForm } from "./conciliation-outcome-form";

/**
 * Conciliación previa ante el comité de convivencia (paso 5.3.1): plazo,
 * fundamento, partes, audiencia y resultado. Solo el comité
 * (`sanctions.conciliation.record`) programa la audiencia y registra el
 * resultado; los demás la ven en solo lectura.
 */
export function PscConciliationPanel({
  processId,
  code,
  conciliation,
  canRecord,
}: {
  processId: string;
  code: string;
  conciliation: PscConciliation;
  canRecord: boolean;
}) {
  const open = conciliation.outcome === null;
  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader
        title="Conciliación previa"
        description="La conducta exige intentar la conciliación ante el Comité de Convivencia antes de citar a descargos."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Fact label="Partes">{conciliation.parties}</Fact>
        <Fact label="Fundamento">{conciliation.basis}</Fact>
        <Fact label="Fecha límite">
          {formatCalendarDate(conciliation.deadline)}
          {open && ` · ${conciliation.businessDaysLeft} días hábiles`}
        </Fact>
        <Fact label="Audiencia">
          {conciliation.hearing
            ? `${formatCalendarDate(conciliation.hearing.date)}, ${conciliation.hearing.time} · ${conciliation.hearing.place}`
            : "Sin programar"}
        </Fact>
        <Fact label="Comité de Convivencia">
          {conciliation.committee.length
            ? conciliation.committee.map(({ name }) => name).join(", ")
            : "Sin miembros vigentes"}
        </Fact>
        {conciliation.outcome && (
          <Fact label="Resultado">
            {CONCILIATION_OUTCOME_LABELS[conciliation.outcome]}
            {conciliation.outcomeOn && ` · ${formatCalendarDate(conciliation.outcomeOn)}`}
          </Fact>
        )}
      </div>

      {open && conciliation.committee.length === 0 && (
        <p role="status" className="rounded-card border border-warning bg-warning-soft p-3 text-sm text-warning-ink">
          {NO_COMMITTEE_WARNING}{" "}
          <Link href={TENANT_ROUTES.members} className="font-medium underline">
            Roles y responsabilidades
          </Link>
        </p>
      )}

      {!open && <ConciliationResult conciliation={conciliation} />}

      {open &&
        (canRecord ? (
          <div className="flex flex-col gap-6">
            {conciliation.canSchedule && (
              <ConciliationHearingForm
                processId={processId}
                code={code}
                deadline={conciliation.deadline}
                rescheduling={conciliation.hearing !== null}
              />
            )}
            <ConciliationOutcomeForm
              processId={processId}
              code={code}
              hearingScheduled={conciliation.hearing !== null}
            />
          </div>
        ) : (
          <p className="w-fit rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink-soft">
            {PENDING_COMMITTEE_LABEL}
          </p>
        ))}
    </section>
  );
}

function ConciliationResult({ conciliation }: { conciliation: PscConciliation }) {
  const { waiver, commitments, record } = conciliation;
  return (
    <div className="flex flex-col gap-3 rounded-md border border-line bg-subtle p-4 text-sm">
      {waiver && (
        <p className="text-navy">
          Renuncia {waiver.channel === "ONLINE" ? "por el formulario" : "por escrito"}
          {waiver.byName && ` de ${waiver.byName}`}
          {waiver.reason && `: «${waiver.reason}»`}
        </p>
      )}
      {commitments.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Compromisos</span>
          <ol className="flex list-decimal flex-col gap-0.5 pl-5 text-navy">
            {commitments.map((commitment) => (
              <li key={commitment}>{commitment}</li>
            ))}
          </ol>
        </div>
      )}
      {record && (
        <a href={record.url} target="_blank" rel="noreferrer" className="w-fit font-medium text-petrol hover:underline">
          {record.fileName}
        </a>
      )}
      {conciliation.recordedByName && (
        <span className="text-xs text-ink-soft">Registrado por {conciliation.recordedByName}</span>
      )}
    </div>
  );
}
