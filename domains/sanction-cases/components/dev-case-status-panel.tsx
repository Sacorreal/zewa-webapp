"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SANCTION_STATUS_LABELS } from "@/domains/sanction-processes/content/sanction-labels";
import {
  SANCTION_PROCESS_STATUSES,
  type SanctionProcessStatus,
} from "@/domains/sanction-processes/types/sanction-process.types";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { overrideCaseStatus } from "../services/admin-case-dev.actions";
import { overrideCaseStatusSchema } from "../validations/sanction-case.schema";

const STATUS_CHOICES = SANCTION_PROCESS_STATUSES.map((value) => ({ value, label: SANCTION_STATUS_LABELS[value].label }));

/** Solo desarrollo: lleva un expediente a cualquier estado para probar el flujo. */
export function DevCaseStatusPanel({ clientId }: { clientId: string }) {
  const [processId, setProcessId] = useState("");
  const [status, setStatus] = useState<SanctionProcessStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const change = useMutation({
    mutationFn: (input: unknown) => unwrapAction(overrideCaseStatus(clientId, input)),
    onSuccess: () => toast.success("Estado cambiado (queda en el historial y la auditoría)."),
  });

  function submit() {
    const parsed = overrideCaseStatusSchema.safeParse({ processId, status: status ?? undefined, reason });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    change.mutate(parsed.data);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">
        Herramienta de pruebas: no existe fuera de los ambientes de desarrollo.
      </p>
      <FormAlert message={error ?? change.error?.message} />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField id="dev-process" label="Id del proceso">
          <Input id="dev-process" value={processId} onChange={(event) => setProcessId(event.target.value.trim())} />
        </FormField>
        <FormField id="dev-status" label="Nuevo estado">
          <ChoiceSelect id="dev-status" choices={STATUS_CHOICES} value={status} onChange={setStatus} placeholder="Estado" />
        </FormField>
        <FormField id="dev-reason" label="Motivo">
          <Input id="dev-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
        </FormField>
      </div>
      <Button variant="outline" className="w-fit" onClick={submit} disabled={change.isPending}>
        Cambiar estado
      </Button>
    </div>
  );
}
