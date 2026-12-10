"use client";

import { Sparkles } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { Button } from "@/components/ui/button";
import { usePscClassification } from "../../hooks/use-psc-classification.hooks";
import type { PscCase } from "../../types/psc-case.types";
import { ClassificationConfirmForm } from "./classification-confirm-form";
import { ClassificationOutcomeCard } from "./classification-outcome-card";
import { ClassificationProposal } from "./classification-proposal";

export interface ClassificationPermissions {
  /** `fines.classification.manage`: pedir la clasificación al agente. */
  canRequest: boolean;
  /** `fines.classification.confirm`: confirmar o descartar (solo el Consejo). */
  canConfirm: boolean;
}

/**
 * Clasificación del hecho (pasos 5.2 y 5.3): en REGISTRO, la propuesta del
 * agente y el formulario del Consejo; en CLASIFICADO, lo confirmado.
 */
export function PscClassificationPanel({
  sanctionCase,
  permissions,
}: {
  sanctionCase: PscCase;
  permissions: ClassificationPermissions;
}) {
  const { process, classification: confirmation, documents } = sanctionCase;
  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader
        title="Clasificación"
        description="La conducta del catálogo en la que encaja el hecho. La propone el agente y la confirma un consejero."
      />
      {confirmation ? (
        <ClassificationOutcomeCard confirmation={confirmation} documents={documents} />
      ) : (
        process.status === "REGISTERED" && (
          <PendingClassification processId={process.id} code={process.code} permissions={permissions} />
        )
      )}
    </section>
  );
}

function PendingClassification({
  processId,
  code,
  permissions,
}: {
  processId: string;
  code: string;
  permissions: ClassificationPermissions;
}) {
  const { classification, loading, request } = usePscClassification(processId);
  const running = classification?.status === "RUNNING" || request.isPending;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-petrol/40 bg-sage/40 p-4">
        <p className="flex items-center gap-2 text-sm text-navy">
          <Sparkles className="size-4 text-petrol" aria-hidden="true" />
          {running
            ? "El agente está clasificando el hecho…"
            : classification
              ? "Propuesta del agente: es una ayuda, el Consejo decide."
              : "Aún no se ha pedido la clasificación con IA."}
        </p>
        {permissions.canRequest && (
          <Button type="button" variant="outline" size="sm" disabled={running} onClick={() => request.mutate()}>
            {running ? "Clasificando…" : classification ? "Clasificar de nuevo" : "Clasificar con IA"}
          </Button>
        )}
      </div>
      {loading && <p className="text-sm text-ink-soft">Cargando la clasificación…</p>}
      {classification?.status === "FAILED" && (
        <p className="text-sm text-destructive">
          {classification.failureReason ?? "La clasificación no terminó."} El Consejo puede clasificar a mano.
        </p>
      )}
      {classification?.status === "COMPLETED" && <ClassificationProposal classification={classification} />}
      {permissions.canConfirm && !running && !loading && (
        <div className="flex flex-col gap-3 border-t border-line pt-4">
          <h3 className="text-sm font-semibold text-navy">Decisión del Consejo</h3>
          <ClassificationConfirmForm
            key={classification?.id ?? "manual"}
            processId={processId}
            code={code}
            classification={classification}
          />
        </div>
      )}
    </div>
  );
}
