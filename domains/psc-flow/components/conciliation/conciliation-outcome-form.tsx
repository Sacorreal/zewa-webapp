"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AttachmentsField, type UploadedAttachment } from "@/components/shared/attachments-field";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CASE_ATTACHMENT_ACCEPT,
  caseAttachmentError,
} from "@/domains/sanction-cases/validations/sanction-case.schema";
import {
  COMMITTEE_OUTCOME_HINTS,
  CONCILIATION_OUTCOME_LABELS,
  CONCILIATION_RECORD_HINT,
} from "../../content/psc-conciliation-labels";
import { conciliationRecordSteps, useRecordConciliationOutcome } from "../../hooks/use-psc-conciliation.hooks";
import { COMMITTEE_OUTCOMES, type CommitteeOutcome } from "../../types/psc-conciliation.types";
import { CONCILIATION_LIMITS, conciliationOutcomeSchema } from "../../validations/psc-conciliation.schema";

type Errors = Partial<Record<"outcome" | "recordAttachmentId" | "commitments", string>>;

/**
 * Resultado que registra el comité con el acta o el escrito de renuncia:
 * acuerdo (con compromisos), sin acuerdo, inasistencia o renuncia escrita.
 * Sin audiencia programada solo cabe la renuncia escrita.
 */
export function ConciliationOutcomeForm({
  processId,
  code,
  hearingScheduled,
}: {
  processId: string;
  code: string;
  hearingScheduled: boolean;
}) {
  const [outcome, setOutcome] = useState<CommitteeOutcome | null>(null);
  const [record, setRecord] = useState<UploadedAttachment[]>([]);
  const [commitments, setCommitments] = useState<string[]>([""]);
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);
  const save = useRecordConciliationOutcome(processId);
  const choices: { value: CommitteeOutcome; label: string }[] = COMMITTEE_OUTCOMES.filter((value) => hearingScheduled || value === "WAIVED").map((value) => ({
    value,
    label: CONCILIATION_OUTCOME_LABELS[value],
  }));
  const parsed = conciliationOutcomeSchema.safeParse({
    outcome,
    recordAttachmentId: record[0]?.id,
    commitments: outcome === "AGREEMENT" ? commitments : [],
  });

  function review() {
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({
        outcome: fields.outcome?.[0],
        recordAttachmentId: fields.recordAttachmentId?.[0],
        commitments: fields.commitments?.[0],
      });
      return;
    }
    setErrors({});
    setConfirming(true);
  }

  const updateCommitment = (index: number, value: string) =>
    setCommitments((current) => current.map((item, position) => (position === index ? value : item)));

  return (
    <div className="flex flex-col gap-4 border-t border-line pt-5">
      <h3 className="text-sm font-semibold text-navy">Registrar el resultado</h3>
      <FormField
        id="conciliation-outcome"
        label="Resultado"
        error={errors.outcome}
        hint={outcome ? COMMITTEE_OUTCOME_HINTS[outcome] : undefined}
      >
        <ChoiceSelect
          id="conciliation-outcome"
          choices={choices}
          value={outcome}
          onChange={(value) => setOutcome(value)}
          placeholder="Elegir resultado"
          error={errors.outcome}
        />
      </FormField>
      {outcome === "AGREEMENT" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-navy">Compromisos del acuerdo</span>
          {commitments.map((commitment, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                aria-label={`Compromiso ${index + 1}`}
                maxLength={CONCILIATION_LIMITS.commitment}
                value={commitment}
                onChange={(event) => updateCommitment(index, event.target.value)}
              />
              {commitments.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Quitar compromiso ${index + 1}`}
                  onClick={() => setCommitments((current) => current.filter((_, position) => position !== index))}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          ))}
          {errors.commitments && <p className="text-xs text-destructive">{errors.commitments}</p>}
          {commitments.length < CONCILIATION_LIMITS.commitments && (
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => setCommitments((current) => [...current, ""])}
            >
              <Plus className="size-4" aria-hidden="true" />
              Agregar compromiso
            </Button>
          )}
        </div>
      )}
      <AttachmentsField
        id="conciliation-record"
        label={outcome === "WAIVED" ? "Escrito de renuncia" : "Acta de la audiencia"}
        hint={errors.recordAttachmentId ?? CONCILIATION_RECORD_HINT}
        accept={CASE_ATTACHMENT_ACCEPT}
        max={1}
        value={record}
        onChange={setRecord}
        validate={caseAttachmentError}
        stepsFor={(file) => conciliationRecordSteps(processId, file)}
      />
      <Button className="w-fit" onClick={review}>
        Registrar resultado
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Resultado de la conciliación de ${code}`}
        description={`${outcome ? COMMITTEE_OUTCOME_HINTS[outcome] : ""} El resultado queda registrado y no se puede cambiar.`}
        confirmLabel="Registrar"
        pending={save.isPending}
        onConfirm={() => parsed.success && save.mutate(parsed.data, { onSettled: () => setConfirming(false) })}
      />
    </div>
  );
}
