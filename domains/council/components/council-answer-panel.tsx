"use client";

import { useMutation } from "@tanstack/react-query";
import { CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { formatDateTime } from "@/lib/format";
import { COUNCIL_ROLE_LABELS } from "../content/council-labels";
import { answerCouncilAppointment } from "../services/council-acceptance.actions";
import type { CouncilAcceptancePreview } from "../types/council.types";
import type { CouncilAnswerInput } from "../validations/council.schema";

type Answer = CouncilAnswerInput["answer"];

const OUTCOMES: Record<Answer, { title: string; description: string }> = {
  accept: {
    title: "Nombramiento aceptado",
    description: "Tu nombramiento quedó en firme. La administración del conjunto ya puede verlo.",
  },
  decline: {
    title: "Nombramiento rechazado",
    description: "Registramos tu respuesta. La administración del conjunto será quien lo vea.",
  },
};

/** Aceptar o rechazar el nombramiento (rechazar pide confirmación). */
export function CouncilAnswerPanel({ token, preview }: { token: string; preview: CouncilAcceptancePreview }) {
  const [confirmDecline, setConfirmDecline] = useState(false);
  const answer = useMutation({
    mutationFn: (value: Answer) => unwrapAction(answerCouncilAppointment({ token, answer: value })),
  });

  if (answer.isSuccess && answer.variables) {
    const outcome = OUTCOMES[answer.variables];
    const Icon = answer.variables === "accept" ? CircleCheck : CircleX;
    return (
      <div className="flex items-start gap-3 text-sm text-ink" role="status">
        <Icon className="mt-0.5 size-5 shrink-0 text-petrol" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="font-medium text-navy">{outcome.title}</p>
          <p>{outcome.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid gap-3 rounded-card border border-line bg-subtle p-4 text-sm">
        <div>
          <dt className="text-ink-soft">Rol</dt>
          <dd className="font-medium text-navy">{COUNCIL_ROLE_LABELS[preview.role]}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Inmueble</dt>
          <dd className="font-medium text-navy">{preview.propertyLabel}</dd>
        </div>
        {preview.expiresAt && (
          <div>
            <dt className="text-ink-soft">El enlace vence</dt>
            <dd className="text-navy">{formatDateTime(preview.expiresAt)}</dd>
          </div>
        )}
      </dl>
      <FormAlert message={answer.error?.message} />
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button className="sm:flex-1" disabled={answer.isPending} onClick={() => answer.mutate("accept")}>
          {answer.isPending && answer.variables === "accept" ? "Aceptando…" : "Aceptar nombramiento"}
        </Button>
        <Button
          variant="outline"
          className="sm:flex-1"
          disabled={answer.isPending}
          onClick={() => setConfirmDecline(true)}
        >
          Rechazar
        </Button>
      </div>
      <ConfirmationDialog
        open={confirmDecline}
        onOpenChange={setConfirmDecline}
        title="Rechazar nombramiento"
        description="Si rechazas, el enlace dejará de funcionar y la administración tendría que nombrarte de nuevo."
        confirmLabel="Rechazar"
        tone="destructive"
        pending={answer.isPending}
        onConfirm={() => answer.mutate("decline", { onSettled: () => setConfirmDecline(false) })}
      />
    </div>
  );
}
