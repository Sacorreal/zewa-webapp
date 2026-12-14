"use client";

import { useMutation } from "@tanstack/react-query";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { formatCalendarDate } from "@/lib/format";
import { waiveConciliation } from "../../services/conciliation-waiver.actions";
import type { ConciliationWaiverView } from "../../types/psc-conciliation.types";
import { CONCILIATION_LIMITS } from "../../validations/psc-conciliation.schema";

/**
 * Renuncia a la conciliación (CA-22): es definitiva, el proceso continúa con
 * la citación a descargos ante el Consejo y, si la audiencia estaba
 * programada, se cancela.
 */
export function ConciliationWaiverPanel({ token, view }: { token: string; view: ConciliationWaiverView }) {
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);
  const waive = useMutation({ mutationFn: () => unwrapAction(waiveConciliation({ token, reason })) });

  if (waive.isSuccess) {
    return (
      <div className="flex items-start gap-3 text-sm text-ink" role="status">
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-petrol" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="font-medium text-navy">Renuncia registrada</p>
          <p>
            El proceso continuará ante el Consejo de Administración, que le enviará la citación a descargos para que
            presente su versión de los hechos.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid gap-3 rounded-card border border-line bg-subtle p-4 text-sm">
        <div>
          <dt className="text-ink-soft">Expediente</dt>
          <dd className="font-medium text-navy">
            {view.processCode} · {view.unitLocation}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">Audiencia</dt>
          <dd className="text-navy">
            {view.hearing
              ? `${formatCalendarDate(view.hearing.date)}, ${view.hearing.time} · ${view.hearing.place}`
              : "Sin programar"}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">La conciliación vence</dt>
          <dd className="text-navy">{formatCalendarDate(view.deadline)}</dd>
        </div>
      </dl>
      <p className="rounded-card border border-warning bg-warning-soft p-3 text-sm text-warning-ink">
        La renuncia es definitiva: no habrá audiencia de conciliación y el proceso pasará al Consejo de Administración
        para la citación a descargos y la eventual sanción.
      </p>
      <FormField id="waiver-reason" label="Motivo (opcional)">
        <Textarea
          {...fieldA11y("waiver-reason")}
          rows={4}
          maxLength={CONCILIATION_LIMITS.waiverReason}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
      <FormAlert message={waive.error?.message} />
      <Button variant="destructive" disabled={waive.isPending} onClick={() => setConfirming(true)}>
        Renunciar a la conciliación
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Renunciar a la conciliación"
        description="Esta decisión no se puede deshacer. El proceso continuará con la citación a descargos."
        confirmLabel="Renunciar"
        tone="destructive"
        pending={waive.isPending}
        onConfirm={() => waive.mutate(undefined, { onSettled: () => setConfirming(false) })}
      />
    </div>
  );
}
