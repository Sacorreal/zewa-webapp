"use client";

import Link from "next/link";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CONCILIATION_STAGE_ANCHOR } from "../content/sanction-settings-labels";
import { useUpdateConciliationStage } from "../hooks/use-sanction-settings.hooks";
import type { ConciliationStageView } from "../types/sanction-settings.types";

/**
 * Etapa de conciliación previa ante el Comité de Convivencia (CA-12): solo se
 * habilita con miembros vigentes del comité, y no se deshabilita mientras la
 * tabla de tasación vigente tenga conductas que la exigen.
 */
export function ConciliationStageForm({ view, canManage }: { view: ConciliationStageView; canManage: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const update = useUpdateConciliationStage();
  const next = !view.enabled;
  const blockedByCommittee = next && view.committee.length === 0;
  const blockedByConducts = !next && view.requiringConducts.length > 0;

  return (
    <section
      id={CONCILIATION_STAGE_ANCHOR}
      className="flex scroll-mt-24 flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <header>
        <h2 className="type-h4 text-navy">Conciliación previa</h2>
        <p className="text-sm text-ink-soft">
          {view.enabled ? "Habilitada." : "No habilitada."} Las conductas que la exigen pasan por una audiencia ante el
          Comité de Convivencia antes de la citación a descargos.
        </p>
      </header>
      <dl className="flex flex-col gap-2 text-sm">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Comité de Convivencia</dt>
          <dd className="text-navy">
            {view.committee.length ? view.committee.map(({ name }) => name).join(", ") : "Sin miembros vigentes"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Conductas que la exigen</dt>
          <dd className="text-navy">
            {view.requiringConducts.length
              ? view.requiringConducts.map(({ name }) => name).join(", ")
              : "Ninguna en la tabla vigente"}
          </dd>
        </div>
      </dl>
      {canManage && blockedByCommittee && (
        <p className="text-xs text-warning-ink">
          Para habilitarla, asigne el rol de Comité de Convivencia en{" "}
          <Link href={TENANT_ROUTES.members} className="font-medium underline">
            Roles y responsabilidades
          </Link>
          .
        </p>
      )}
      {canManage && blockedByConducts && (
        <p className="text-xs text-warning-ink">
          Para deshabilitarla, quite antes la exigencia de conciliación en la{" "}
          <Link href={TENANT_ROUTES.fineSchedule} className="font-medium underline">
            tabla de tasación
          </Link>
          .
        </p>
      )}
      {canManage && (
        <Button
          className="w-fit"
          variant={view.enabled ? "outline" : "default"}
          disabled={blockedByCommittee || blockedByConducts}
          onClick={() => setConfirming(true)}
        >
          {view.enabled ? "Deshabilitar la etapa" : "Habilitar la etapa"}
        </Button>
      )}
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={view.enabled ? "Deshabilitar la conciliación previa" : "Habilitar la conciliación previa"}
        description={
          view.enabled
            ? "La tabla de tasación ya no podrá exigir la conciliación. Los expedientes que están en la etapa siguen su curso."
            : "La tabla de tasación podrá exigir la conciliación por conducta; esos expedientes pasarán por el comité antes de la citación."
        }
        confirmLabel={view.enabled ? "Deshabilitar" : "Habilitar"}
        pending={update.isPending}
        onConfirm={() => update.mutate(next, { onSettled: () => setConfirming(false) })}
      />
    </section>
  );
}
