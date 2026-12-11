"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Fact } from "@/components/shared/fact";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { propertyRoute, TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate } from "@/lib/format";
import { calculationWording } from "../../content/psc-classification-labels";
import { LEASED_WITHOUT_LESSEES_WARNING, RESPONDENT_CAPACITY_LABELS } from "../../content/psc-labels";
import {
  CONCILIATION_PENDING_NOTICE,
  PENDING_COUNCIL_LABEL,
  SUMMONS_PREVIEW_SECTIONS,
} from "../../content/psc-summons-labels";
import { useConfirmPscSummons, usePscSummonsPreview } from "../../hooks/use-psc-summons.hooks";
import type { PscSummonsPreview } from "../../types/psc-summons.types";

/**
 * Fijación del valor y citación a descargos (pasos 5.4 y 5.5), en CLASIFICADO:
 * la vista previa con la tasación de hoy, los responsables que se citarían y
 * lo que impide citar. Solo un consejero (`fines.assessment.confirm`) fija el
 * valor; los demás ven «Pendiente de fijación por el Consejo».
 */
export function PscSummonsPanel({
  processId,
  propertyId,
  code,
  canFix,
}: {
  processId: string;
  propertyId: string;
  code: string;
  canFix: boolean;
}) {
  const { data: preview, isLoading, error } = usePscSummonsPreview(processId);
  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader
        title="Valor y citación a descargos"
        description="El valor se calcula con la cuota y los antecedentes de hoy y queda fijado al enviar la citación: después no cambia."
      />
      {isLoading && <Skeleton className="h-40 w-full" />}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {preview && (
        <>
          <SummonsReadiness preview={preview} propertyId={propertyId} />
          <SummonsRecipients preview={preview} />
          <SummonsCalculation preview={preview} />
          <SummonsPreviewSections preview={preview} />
          {canFix ? (
            <ConfirmSummonsButton processId={processId} code={code} disabled={!preview.ready} />
          ) : (
            <p className="w-fit rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink-soft">
              {PENDING_COUNCIL_LABEL}
            </p>
          )}
        </>
      )}
    </section>
  );
}

function SummonsReadiness({ preview, propertyId }: { preview: PscSummonsPreview; propertyId: string }) {
  if (preview.conciliationRequired) {
    return (
      <p role="status" className="rounded-card border border-warning bg-warning-soft p-3 text-sm text-warning-ink">
        {CONCILIATION_PENDING_NOTICE}
      </p>
    );
  }
  if (preview.blockers.length === 0) return null;
  return (
    <div role="alert" className="flex flex-col gap-2 rounded-card border border-destructive/30 bg-destructive/5 p-3">
      <span className="text-sm font-medium text-destructive">No se puede fijar el valor ni enviar la citación:</span>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-destructive">
        {preview.blockers.map((blocker) => (
          <li key={blocker}>{blocker}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-4 text-sm">
        <Link href={propertyRoute(propertyId)} className="font-medium text-petrol hover:underline">
          Ficha del inmueble (cuota)
        </Link>
        <Link href={TENANT_ROUTES.census} className="font-medium text-petrol hover:underline">
          Censo (responsables y correos)
        </Link>
      </div>
    </div>
  );
}

function SummonsRecipients({ preview }: { preview: PscSummonsPreview }) {
  const { respondents, informed } = preview;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <Fact label={`Se cita a: ${RESPONDENT_CAPACITY_LABELS[respondents.capacity].toLowerCase()}`}>
        {respondents.people.length
          ? respondents.people
              .map(({ name, hasEmail }) => (hasEmail ? name : `${name} (sin correo)`))
              .join(", ")
          : "Ninguno en el censo"}
      </Fact>
      <Fact label="Copia informativa">{informed.length ? informed.map(({ name }) => name).join(", ") : "Nadie"}</Fact>
      <Fact label="Plazo para descargos">
        {preview.defenseTermDays} días hábiles · hasta el {formatCalendarDate(preview.expectedDefenseDeadline)} si
        se entrega hoy
      </Fact>
      {respondents.warning === "LEASED_WITHOUT_LESSEES" && (
        <p className="text-xs text-warning-ink sm:col-span-2 lg:col-span-3">{LEASED_WITHOUT_LESSEES_WARNING}</p>
      )}
    </div>
  );
}

function SummonsCalculation({ preview }: { preview: PscSummonsPreview }) {
  const { headline, details } = calculationWording(preview.calculation);
  return (
    <div className="flex flex-col gap-1 rounded-md border border-line bg-subtle p-4 text-sm">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Tasación con los datos de hoy</span>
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
  );
}

/** Lo que diría la citación: las variables ya resueltas del formato. */
function SummonsPreviewSections({ preview }: { preview: PscSummonsPreview }) {
  return (
    <details className="rounded-md border border-line p-4 text-sm">
      <summary className="cursor-pointer font-medium text-navy">Vista previa de la citación</summary>
      <dl className="mt-3 flex flex-col gap-3">
        {SUMMONS_PREVIEW_SECTIONS.map(({ key, label }) => (
          <div key={key} className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</dt>
            <dd className="whitespace-pre-line text-navy">{preview.summons[key] ?? "Por completar"}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function ConfirmSummonsButton({ processId, code, disabled }: { processId: string; code: string; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const confirm = useConfirmPscSummons(processId);
  return (
    <>
      <Button className="w-fit" disabled={disabled} onClick={() => setOpen(true)}>
        <Send className="size-4" aria-hidden="true" />
        Fijar valor y enviar citación
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={`Fijar el valor de ${code}`}
        description="El valor (o la medida) queda fijado y no cambia aunque cambien la cuota o los antecedentes. Se expide la citación a descargos y se envía a los responsables; el plazo corre desde su entrega."
        confirmLabel="Fijar y enviar"
        pending={confirm.isPending}
        onConfirm={() => confirm.mutate(undefined, { onSettled: () => setOpen(false) })}
      />
    </>
  );
}
