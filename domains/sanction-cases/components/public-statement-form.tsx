"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { AttachmentsField, type UploadedAttachment } from "@/components/shared/attachments-field";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { publicAttachmentSteps, useSubmitStatement } from "../hooks/use-public-case.hooks";
import type { PublicFormRoute } from "../services/public-case.actions";
import type { PublicForm } from "../types/sanction-case.types";
import {
  CASE_ATTACHMENT_ACCEPT,
  CASE_LIMITS,
  caseAttachmentError,
  statementSchema,
} from "../validations/sanction-case.schema";

const COPY: Record<PublicFormRoute, { label: string; closed: string }> = {
  defense: {
    label: "Justificación de su inasistencia o de la falta de poder",
    closed: "El plazo para presentar descargos no está abierto.",
  },
  appeal: {
    label: "Argumentos del recurso de reposición",
    closed: "El plazo para presentar el recurso de reposición no está abierto.",
  },
};

/** Escrito del propietario (descargos o reposición) con sus pruebas. */
export function PublicStatementForm({
  token,
  form,
  state,
}: {
  token: string;
  form: PublicFormRoute;
  state: PublicForm;
}) {
  const [statement, setStatement] = useState("");
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [error, setError] = useState<string>();
  const submit = useSubmitStatement(token, form);

  if (state.submittedAt) {
    return (
      <div className="flex items-start gap-3 rounded-card bg-sage/50 p-4 text-sm">
        <CircleCheck className="mt-0.5 size-5 text-petrol" aria-hidden="true" />
        <p>
          Recibimos su escrito el {formatDateTime(state.submittedAt)}. Le enviamos la constancia a su correo; el Consejo
          de Administración lo estudiará y le notificará su decisión.
        </p>
      </div>
    );
  }
  if (!state.open) return <p className="rounded-card bg-subtle p-4 text-sm text-ink-soft">{COPY[form].closed}</p>;

  function send() {
    const parsed = statementSchema.safeParse({ statement });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    submit.mutate(parsed.data);
  }

  return (
    <div className="flex flex-col gap-5">
      {state.until && (
        <p className="text-sm text-ink-soft">Puede enviarlo hasta el {formatCalendarDate(state.until)}.</p>
      )}
      <FormAlert message={submit.error?.message} />
      <FormField id="statement" label={COPY[form].label} error={error}>
        <Textarea
          {...fieldA11y("statement", error)}
          rows={10}
          maxLength={CASE_LIMITS.statement}
          value={statement}
          onChange={(event) => setStatement(event.target.value)}
        />
      </FormField>
      <AttachmentsField
        id="statement-attachments"
        label="Pruebas (opcional)"
        hint={`PDF, JPG o PNG de hasta 20 MB; máximo ${CASE_LIMITS.attachmentsPerStage} archivos.`}
        accept={CASE_ATTACHMENT_ACCEPT}
        max={CASE_LIMITS.attachmentsPerStage}
        value={attachments}
        onChange={setAttachments}
        validate={caseAttachmentError}
        stepsFor={(file) => publicAttachmentSteps(token, form, file)}
        disabled={submit.isPending}
      />
      <Button className="w-fit" onClick={send} disabled={submit.isPending}>
        {submit.isPending ? "Enviando…" : "Enviar"}
      </Button>
    </div>
  );
}
