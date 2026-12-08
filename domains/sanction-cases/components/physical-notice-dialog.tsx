"use client";

import { useState } from "react";
import { AttachmentsField, type UploadedAttachment } from "@/components/shared/attachments-field";
import { ChoiceSelect } from "@/components/shared/choice-select";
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
import { todayInColombia } from "@/lib/format";
import { PHYSICAL_NOTICE_METHOD_LABELS } from "../content/sanction-case-labels";
import { caseAttachmentSteps, usePhysicalNotice } from "../hooks/use-sanction-case.hooks";
import { PHYSICAL_NOTICE_METHODS, type PhysicalNoticeMethod } from "../types/sanction-case.types";
import {
  CASE_ATTACHMENT_ACCEPT,
  caseAttachmentError,
  physicalNoticeSchema,
} from "../validations/sanction-case.schema";

const METHOD_CHOICES = PHYSICAL_NOTICE_METHODS.map((value) => ({
  value,
  label: PHYSICAL_NOTICE_METHOD_LABELS[value],
}));

type Errors = Partial<Record<"notifiedOn" | "method" | "attachmentId", string>>;

/** Registra que un acto se notificó en físico (con soporte obligatorio). */
export function PhysicalNoticeDialog({
  processId,
  documentId,
  documentTitle,
}: {
  processId: string;
  documentId: string;
  documentTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const [notifiedOn, setNotifiedOn] = useState(todayInColombia());
  const [method, setMethod] = useState<PhysicalNoticeMethod | null>(null);
  const [receivedBy, setReceivedBy] = useState("");
  const [support, setSupport] = useState<UploadedAttachment[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const record = usePhysicalNotice(processId);

  function submit() {
    const parsed = physicalNoticeSchema.safeParse({
      notifiedOn,
      method: method ?? undefined,
      receivedBy: receivedBy || undefined,
      attachmentId: support[0]?.id,
    });
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({ notifiedOn: fields.notifiedOn?.[0], method: fields.method?.[0], attachmentId: fields.attachmentId?.[0] });
      return;
    }
    setErrors({});
    record.mutate({ documentId, input: parsed.data }, { onSuccess: () => setOpen(false) });
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Registrar notificación física
      </Button>
      <Dialog open={open} onOpenChange={(next) => !record.isPending && setOpen(next)}>
        <DialogContent showCloseButton={!record.isPending}>
          <DialogHeader>
            <DialogTitle>Notificación física</DialogTitle>
            <DialogDescription>
              {documentTitle}. Si es la primera notificación, los plazos corren desde la fecha indicada.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <FormAlert message={record.error?.message} />
            <FormField id="notice-date" label="Fecha de la notificación" error={errors.notifiedOn}>
              <Input
                {...fieldA11y("notice-date", errors.notifiedOn)}
                type="date"
                max={todayInColombia()}
                value={notifiedOn}
                onChange={(event) => setNotifiedOn(event.target.value)}
              />
            </FormField>
            <FormField id="notice-method" label="Método" error={errors.method}>
              <ChoiceSelect
                id="notice-method"
                choices={METHOD_CHOICES}
                value={method}
                onChange={setMethod}
                placeholder="Elige el método"
                error={errors.method}
              />
            </FormField>
            <FormField id="notice-received-by" label="Quién recibe (opcional)">
              <Input
                id="notice-received-by"
                value={receivedBy}
                onChange={(event) => setReceivedBy(event.target.value)}
              />
            </FormField>
            <AttachmentsField
              id="notice-support"
              label="Soporte de la notificación"
              hint={errors.attachmentId ?? "PDF o foto del recibido, hasta 20 MB."}
              accept={CASE_ATTACHMENT_ACCEPT}
              max={1}
              value={support}
              onChange={setSupport}
              validate={caseAttachmentError}
              stepsFor={(file) => caseAttachmentSteps(processId, "PHYSICAL_NOTICE", file)}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={record.isPending} />}>Cancelar</DialogClose>
            <Button onClick={submit} disabled={record.isPending}>
              {record.isPending ? "Guardando…" : "Registrar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
