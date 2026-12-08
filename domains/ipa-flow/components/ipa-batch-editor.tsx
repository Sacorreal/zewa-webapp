"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { formatMonthlyFee } from "@/domains/properties/content/property-labels";
import { ipaBatchRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { ipaCsvColumns } from "../content/ipa-import";
import { useIpaBatchMutations } from "../hooks/use-ipa-batches.hooks";
import { importIpaBatch } from "../services/ipa-batches.actions";
import type { IpaBatch } from "../types/ipa-batch.types";
import { IpaBatchTable } from "./ipa-batch-table";
import { IpaItemForm } from "./ipa-item-form";

/** Pasos 3.2 y 3.3: armar el listado, revisar la tasación y confirmar. */
export function IpaBatchEditor({ batch, scheme }: { batch: IpaBatch; scheme: UnitLocationScheme }) {
  const { confirm, discard } = useIpaBatchMutations(batch.id);
  const [confirming, setConfirming] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const draft = batch.status === "DRAFT";
  const canConfirm = draft && batch.items.length > 0 && batch.blockedCount === 0;

  return (
    <div className="flex flex-col gap-6">
      {draft && (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <IpaItemForm batchId={batch.id} />
          <section className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="font-heading text-lg font-semibold text-navy">Carga masiva</h2>
            <p className="text-sm text-ink-soft">
              Sube un CSV con la ubicación de cada unidad y su motivo. Una unidad ya listada actualiza su motivo.
            </p>
            <CsvImportDialog
              title="Cargar unidades"
              description="Todo o nada: si una fila tiene errores no se agrega ninguna."
              action={importIpaBatch.bind(null, batch.id)}
              templateHref={`${ipaBatchRoute(batch.id)}/plantilla`}
              columns={ipaCsvColumns(scheme)}
              itemsLabel="unidades"
            />
          </section>
        </div>
      )}

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-subtle px-4 py-3 text-sm">
        <span>
          {batch.items.length} {batch.items.length === 1 ? "unidad" : "unidades"} · total{" "}
          <strong className="tabular-nums">{formatMonthlyFee(batch.totalAmount)}</strong>
          {batch.blockedCount > 0 && (
            <span className="text-destructive"> · {batch.blockedCount} sin poder tasarse</span>
          )}
        </span>
        {draft && (
          <span className="flex gap-2">
            <Button variant="outline" onClick={() => setDiscarding(true)}>
              Descartar listado
            </Button>
            <Button disabled={!canConfirm} onClick={() => setConfirming(true)}>
              Confirmar y notificar
            </Button>
          </span>
        )}
      </section>
      <FormAlert message={confirm.error?.message} />
      {batch.items.length > 0 && <IpaBatchTable batch={batch} />}

      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="¿Confirmar el listado?"
        description={`Se abrirán ${batch.items.length} expedientes, se fijará el valor de cada sanción y se enviará la citación a descargos a cada propietario y sus apoderados. El listado no se podrá cambiar.`}
        confirmLabel="Confirmar y notificar"
        pending={confirm.isPending}
        onConfirm={() => confirm.mutate(undefined, { onSettled: () => setConfirming(false) })}
      />
      <ConfirmationDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title="¿Descartar el listado?"
        description="Se borrarán las unidades y las pruebas cargadas. No se abre ningún expediente."
        confirmLabel="Descartar"
        tone="destructive"
        pending={discard.isPending}
        onConfirm={() => discard.mutate()}
      />
    </div>
  );
}
