"use client";

import { useState } from "react";
import { AttachmentsField, type UploadedAttachment } from "@/components/shared/attachments-field";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import { caseAttachmentSteps, useCaseAction } from "../hooks/use-sanction-case.hooks";
import type { JudicialRulingOutcome } from "../types/sanction-case.types";
import { CASE_ATTACHMENT_ACCEPT, caseAttachmentError } from "../validations/sanction-case.schema";

function Panel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-petrol/30 bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="font-heading text-lg font-semibold text-navy">{title}</h2>
        <p className="text-sm text-ink-soft">{description}</p>
      </header>
      {children}
    </section>
  );
}

/** Venció el plazo judicial: el Consejo informa si el sancionado impugnó. */
export function JudicialInquiryPanel({ processId }: { processId: string }) {
  const [filed, setFiled] = useState<boolean | null>(null);
  const answer = useCaseAction(processId, "Respuesta registrada.");
  return (
    <Panel
      title="Verificación de impugnación judicial"
      description="¿El sancionado impugnó la sanción ante un juez (art. 62 de la Ley 675 de 2001)?"
    >
      <FormAlert message={answer.error?.message} />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setFiled(true)}>
          Sí, fue impugnada
        </Button>
        <Button onClick={() => setFiled(false)}>No hubo impugnación</Button>
      </div>
      <ConfirmationDialog
        open={filed !== null}
        onOpenChange={(open) => !open && setFiled(null)}
        title={filed ? "¿Suspender el expediente?" : "¿Confirmar que no hubo impugnación?"}
        description={
          filed
            ? "El expediente quedará suspendido hasta que registre el fallo judicial."
            : "La sanción quedará en firme y seguirá a su ejecución: el cargue contable de la multa o el cumplimiento de la medida."
        }
        confirmLabel="Confirmar"
        pending={answer.isPending}
        onConfirm={() =>
          answer.mutate({ action: "judicial-inquiry", input: { filed } }, { onSuccess: () => setFiled(null) })
        }
      />
    </Panel>
  );
}

const RULING_LABELS: Record<JudicialRulingOutcome, string> = {
  CONFIRMS: "El juez confirma la sanción",
  ANNULS: "El juez anula la sanción",
};

/** Expediente suspendido: el Consejo registra el fallo con su soporte. */
export function JudicialRulingPanel({ processId }: { processId: string }) {
  const [outcome, setOutcome] = useState<JudicialRulingOutcome | null>(null);
  const [support, setSupport] = useState<UploadedAttachment[]>([]);
  const [confirming, setConfirming] = useState(false);
  const record = useCaseAction(processId, "Fallo judicial registrado.");
  const ready = outcome !== null && support.length === 1;
  return (
    <Panel title="Fallo judicial" description="Registre el sentido del fallo y adjunte la sentencia o su constancia.">
      <FormAlert message={record.error?.message} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Sentido del fallo</legend>
        {(Object.keys(RULING_LABELS) as JudicialRulingOutcome[]).map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="ruling"
              checked={outcome === option}
              onChange={() => setOutcome(option)}
              className="accent-petrol"
            />
            {RULING_LABELS[option]}
          </label>
        ))}
      </fieldset>
      <AttachmentsField
        id="ruling-support"
        label="Soporte del fallo"
        hint="PDF o foto, hasta 20 MB."
        accept={CASE_ATTACHMENT_ACCEPT}
        max={1}
        value={support}
        onChange={setSupport}
        validate={caseAttachmentError}
        stepsFor={(file) => caseAttachmentSteps(processId, "JUDICIAL", file)}
      />
      <Button className="w-fit" disabled={!ready} onClick={() => setConfirming(true)}>
        Registrar fallo
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="¿Registrar el fallo judicial?"
        description={
          outcome === "ANNULS"
            ? "La sanción se revocará y se cerrará el expediente."
            : "La sanción seguirá a la orden de cargue contable."
        }
        confirmLabel="Registrar"
        pending={record.isPending}
        onConfirm={() =>
          record.mutate(
            { action: "judicial-ruling", input: { outcome, attachmentId: support[0]?.id } },
            { onSuccess: () => setConfirming(false) },
          )
        }
      />
    </Panel>
  );
}
