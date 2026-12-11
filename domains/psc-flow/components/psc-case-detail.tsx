import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { SectionHeader } from "@/components/layout/section-header";
import { Fact } from "@/components/shared/fact";
import { StatusPill } from "@/components/shared/status-pill";
import { CaseTimeline } from "@/domains/sanction-cases/components/case-timeline";
import { SANCTION_STATUS_LABELS, SANCTION_TYPE_INFO } from "@/domains/sanction-processes/content/sanction-labels";
import { sanctionRoute, TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { OFFENDER_CAPACITY_LABELS } from "../content/psc-labels";
import type { PscCase } from "../types/psc-case.types";
import { type ClassificationPermissions, PscClassificationPanel } from "./classification/psc-classification-panel";
import { PscCaseActions } from "./psc-case-actions";
import { PscEvidencePanel } from "./psc-evidence-panel";
import { PscUnitSummary } from "./psc-unit-summary";
import { PscSummonsPanel } from "./summons/psc-summons-panel";

/**
 * Ficha del proceso de convivencia en REGISTRO, CLASIFICADO o ANULADO: el
 * hecho, los responsables calculados, las pruebas, la clasificación, la
 * fijación del valor con la citación (en CLASIFICADO) y el historial. Quien no puede abrir procesos (p. ej. el Consejo) ve el hecho en
 * solo lectura; la clasificación la confirma o descarta el Consejo.
 */
export function PscCaseDetail({
  sanctionCase,
  canManage,
  classification,
  canFixAssessment,
}: {
  sanctionCase: PscCase;
  canManage: boolean;
  classification: ClassificationPermissions;
  /** `fines.assessment.confirm`: fijar el valor y enviar la citación (solo el Consejo). */
  canFixAssessment: boolean;
}) {
  const { process, incident } = sanctionCase;
  const editable = canManage && sanctionCase.editable;
  return (
    <>
      <Link
        href={TENANT_ROUTES.sanctions}
        className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Procesos sancionatorios
      </Link>
      <PageHeader
        eyebrow={`Proceso de ${SANCTION_TYPE_INFO.PSC.label.toLowerCase()}`}
        title={process.code}
        description={`${sanctionCase.unitLocation} · registrado el ${formatDateTime(process.createdAt)}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusPill {...SANCTION_STATUS_LABELS[process.status]} />
        {editable && <PscCaseActions processId={process.id} code={process.code} />}
      </div>

      <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
        <SectionHeader title="El hecho" description="Modo, tiempo y lugar tal como se registraron." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Fact label="Fecha">{formatCalendarDate(incident.occurredOn)}</Fact>
          <Fact label="Hora">{incident.timeLabel}</Fact>
          <Fact label="Lugar">{incident.place}</Fact>
          <Fact label="Reporta">{incident.reportSourceLabel}</Fact>
          <Fact label="Presunto infractor">{OFFENDER_CAPACITY_LABELS[incident.offenderCapacity]}</Fact>
          <Fact label="Parte afectada">{incident.affectedParty?.name ?? "No identificada"}</Fact>
          <Fact label="Multa sucesiva">
            {incident.previousProcess ? (
              <Link href={sanctionRoute(incident.previousProcess.id)} className="text-petrol hover:underline">
                {incident.previousProcess.code}
              </Link>
            ) : (
              "No"
            )}
          </Fact>
          <Fact label="Facultad del Consejo">{incident.councilAuthority.text}</Fact>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Descripción</span>
          <p className="whitespace-pre-line text-sm text-navy">{incident.description}</p>
        </div>
        {canManage && <ReporterDetails reporter={incident.reporter} />}
      </section>

      <section className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
        <SectionHeader
          title="Responsables"
          description="Calculados hoy desde el censo; se fijan al enviar la citación."
        />
        <PscUnitSummary
          propertyId={process.propertyId}
          monthlyFee={sanctionCase.monthlyFee}
          respondents={sanctionCase.respondents}
        />
      </section>

      <PscEvidencePanel processId={process.id} evidence={sanctionCase.evidence} editable={editable} />
      {process.status !== "VOIDED" && (
        <PscClassificationPanel sanctionCase={sanctionCase} permissions={classification} />
      )}
      {process.status === "CLASSIFIED" && (
        <PscSummonsPanel
          processId={process.id}
          propertyId={process.propertyId}
          code={process.code}
          canFix={canFixAssessment}
        />
      )}
      <CaseTimeline sanctionCase={sanctionCase} />
    </>
  );
}

/** Datos internos de quien reporta: solo para la administración, nunca en documentos. */
function ReporterDetails({ reporter }: { reporter: PscCase["incident"]["reporter"] }) {
  const parts = [reporter.name, reporter.property?.location, reporter.contact].filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <p className="rounded-card bg-subtle px-4 py-3 text-xs text-ink-soft">
      <span className="font-medium">Dato interno de quien reporta:</span> {parts.join(" · ")}. No aparece en los
      documentos del proceso.
    </p>
  );
}
