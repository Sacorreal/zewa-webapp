"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { declaredFile } from "@/lib/uploads/direct-upload.client";
import type { DirectUploadSteps } from "@/lib/uploads/use-direct-upload.hooks";
import { getLatestDefenseAnalysis, requestDefenseAnalysis } from "../services/defense-analyses.actions";
import {
  type CaseFormAction,
  type CaseSimpleAction,
  cancelCaseAttachment,
  confirmCaseAttachment,
  recordPhysicalNotice,
  recordPhysicalSubmission,
  requestCaseAttachment,
  runBulkCaseAction,
  runCaseAction,
  runSimpleCaseAction,
} from "../services/sanction-cases.actions";
import type { DefenseStage, TenantAttachmentOrigin, UploadTarget } from "../types/sanction-case.types";

/** Acción del expediente: al terminar, refresca la página (el estado cambió). */
export function useCaseAction(processId: string, successMessage: string) {
  const router = useRouter();
  return useMutation({
    mutationFn: ({ action, input }: { action: CaseFormAction; input: unknown }) =>
      unwrapAction(runCaseAction(processId, action, input)),
    onSuccess: () => {
      toast.success(successMessage);
      router.refresh();
    },
    onError: notifyError,
  });
}

export function useSimpleCaseAction(processId: string) {
  const router = useRouter();
  return useMutation({
    mutationFn: ({ action }: { action: CaseSimpleAction; successMessage: string }) =>
      unwrapAction(runSimpleCaseAction(processId, action)),
    onSuccess: (_, { successMessage }) => {
      toast.success(successMessage);
      router.refresh();
    },
    onError: notifyError,
  });
}

export function usePhysicalNotice(processId: string) {
  const router = useRouter();
  return useMutation({
    mutationFn: ({ documentId, input }: { documentId: string; input: unknown }) =>
      unwrapAction(recordPhysicalNotice(processId, documentId, input)),
    onSuccess: () => {
      toast.success("Notificación física registrada.");
      router.refresh();
    },
    onError: notifyError,
  });
}

export function usePhysicalSubmission(processId: string) {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: unknown) => unwrapAction(recordPhysicalSubmission(processId, input)),
    onSuccess: () => {
      toast.success("Escrito registrado. El Consejo ya puede analizarlo.");
      router.refresh();
    },
    onError: notifyError,
  });
}

export function useBulkCaseAction() {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: unknown) => unwrapAction(runBulkCaseAction(input)),
    onSuccess: () => router.refresh(),
    onError: notifyError,
  });
}

/** Pasos de subida de un soporte del expediente (origen de la zona del conjunto). */
export const caseAttachmentSteps = (
  processId: string,
  origin: TenantAttachmentOrigin,
  file: File,
): DirectUploadSteps<UploadTarget> => ({
  request: () => requestCaseAttachment(processId, origin, declaredFile(file)),
  confirm: ({ id }) => confirmCaseAttachment(processId, origin, id),
  cancel: ({ id }) => cancelCaseAttachment(processId, origin, id),
});

const ANALYSIS_POLL_MS = 3_000;

/** Último concepto de la asistencia IA; consulta de nuevo mientras corre. */
export function useDefenseAnalysis(processId: string, stage: DefenseStage) {
  const queryClient = useQueryClient();
  const key = ["defense-analysis", processId, stage];
  const query = useQuery({
    queryKey: key,
    queryFn: () => unwrapAction(getLatestDefenseAnalysis(processId, stage)),
    refetchInterval: (current) =>
      current.state.data?.status === "RUNNING" ? ANALYSIS_POLL_MS : false,
  });
  const request = useMutation({
    mutationFn: () => unwrapAction(requestDefenseAnalysis(processId, stage)),
    onSuccess: (analysis) => {
      toast.success("La asistencia IA está analizando el escrito.");
      queryClient.setQueryData(key, analysis);
    },
    onError: notifyError,
  });
  return { analysis: query.data ?? null, loading: query.isLoading, request };
}
