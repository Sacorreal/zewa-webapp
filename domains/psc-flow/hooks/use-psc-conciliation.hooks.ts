"use client";

import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { declaredFile } from "@/lib/uploads/direct-upload.client";
import type { DirectUploadSteps } from "@/lib/uploads/use-direct-upload.hooks";
import {
  cancelConciliationRecord,
  confirmConciliationRecord,
  recordConciliationOutcome,
  requestConciliationRecord,
  scheduleConciliationHearing,
} from "../services/psc-conciliation.actions";
import type { ConciliationRecordTarget } from "../types/psc-conciliation.types";
import type { conciliationHearingSchema, conciliationOutcomeSchema } from "../validations/psc-conciliation.schema";

/** Pasos de la subida directa del acta o del escrito de renuncia. */
export const conciliationRecordSteps = (
  processId: string,
  file: File,
): DirectUploadSteps<ConciliationRecordTarget> => ({
  request: () => requestConciliationRecord(processId, declaredFile(file)),
  confirm: ({ id }) => confirmConciliationRecord(processId, id),
  cancel: ({ id }) => cancelConciliationRecord(processId, id),
});

export function useScheduleConciliationHearing(processId: string) {
  return useMutation({
    mutationFn: (input: z.output<typeof conciliationHearingSchema>) =>
      unwrapAction(scheduleConciliationHearing(processId, input)),
    onSuccess: () => toast.success("Audiencia programada. La invitación se está enviando a las partes."),
    onError: notifyError,
  });
}

export function useRecordConciliationOutcome(processId: string) {
  return useMutation({
    mutationFn: (input: z.output<typeof conciliationOutcomeSchema>) =>
      unwrapAction(recordConciliationOutcome(processId, input)),
    onSuccess: () => toast.success("Resultado de la conciliación registrado."),
    onError: notifyError,
  });
}
