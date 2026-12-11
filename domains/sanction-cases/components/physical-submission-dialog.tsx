"use client";

import { useState } from "react";
import { AttachmentsField, type UploadedAttachment } from "@/components/shared/attachments-field";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCalendarDate, todayInColombia } from "@/lib/format";
import { SUBMISSION_KIND_LABELS } from "../content/sanction-case-labels";
import { caseAttachmentSteps, usePhysicalSubmission } from "../hooks/use-sanction-case.hooks";
import type { PhysicalSubmissionStage } from "../types/sanction-case.types";
import {
  CASE_ATTACHMENT_ACCEPT,
  caseAttachmentError,
  physicalSubmissionSchema,
} from "../validations/sanction-case.schema";

type Errors = Partial<Record<"statement" | "filedOn" | "supportAttachmentId", string>>;

/**
 * Registra un escrito (descargos o reposición) que el investigado radicó en
 * físico en la oficina de administración (CA-19): texto, fecha de radicación
 * dentro del plazo y el escrito escaneado como soporte obligatorio.
 */
export function PhysicalSubmissionDialog({
  processId,
  stage,
}: {
  processId: string;
  stage: PhysicalSubmissionStage;
}) {
  const [open, setOpen] = useState(false);
  const [statement, setStatement] = useState("");
  const [filedOn, setFiledOn] = useState(todayInColombia());
  const [support, setSupport] = useState<UploadedAttachment[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const record = usePhysicalSubmission(processId);
  const label = SUBMISSION_KIND_LABELS[stage.kind];
  const today = todayInColombia();
  const latest = stage.deadline < today ? stage.deadline : today;

  function submit() {
    const parsed = physicalSubmissionSchema.safeParse({
      kind: stage.kind,
      statement,
      filedOn,
      supportAttachmentId: support[0]?.id,
    });
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({
        statement: fields.statement?.[0],
        filedOn: fields.filedOn?.[0],
        supportAttachmentId: fields.supportAttachmentId?.[0],
      });
      return;
    }
    setErrors({});
    record.mutate(parsed.data, { onSuccess: () => setOpen(false) });
  }

  return (
    <>
      <Button variant="outline" size="sm" className="w-fit" onClick={() => setOpen(true)}>
        Registrar {label.toLowerCase()} radicados en físico
      </Button>
      <Dialog open={open} onOpenChange={(next) => !record.isPending && setOpen(next)}>
        <DialogContent showCloseButton={!record.isPending}>
          <DialogHeader>
            <DialogTitle>{label} radicados en físico</DialogTitle>
            <DialogDescription>
              Para quien no pudo usar el formulario. Plazo hasta el {formatCalendarDate(stage.deadline)}; el
              escrito queda en el expediente con quién lo registró.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <FormAlert message={record.error?.message} />
            <FormField
              id="physical-statement"
              label="Texto del escrito"
              error={errors.statement}
              hint="Transcríbalo o resúmalo fielmente: es lo que analiza el Consejo."
            >
              <Textarea
                {...fieldA11y("physical-statement", errors.statement)}
                rows={6}
                value={statement}
                onChange={(event) => setStatement(event.target.value)}
              />
            </FormField>
            <FormField id="physical-filed-on" label="Fecha de radicación" error={errors.filedOn}>
              <Input
                {...fieldA11y("physical-filed-on", errors.filedOn)}
                type="date"
                min={stage.notifiedOn ?? undefined}
                max={latest}
                value={filedOn}
                onChange={(event) => setFiledOn(event.target.value)}
              />
            </FormField>
            <AttachmentsField
              id="physical-support"
              label="Escrito escaneado"
              hint={errors.supportAttachmentId ?? "PDF o foto con el sello de radicación, hasta 20 MB."}
              accept={CASE_ATTACHMENT_ACCEPT}
              max={1}
              value={support}
              onChange={setSupport}
              validate={caseAttachmentError}
              stepsFor={(file) => caseAttachmentSteps(processId, stage.kind, file)}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={record.isPending} />}>Cancelar</DialogClose>
            <Button onClick={submit} disabled={record.isPending}>
              {record.isPending ? "Guardando…" : "Registrar escrito"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
