"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ipaBatchRoute, TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { declaredFile } from "@/lib/uploads/direct-upload.client";
import type { DirectUploadSteps } from "@/lib/uploads/use-direct-upload.hooks";
import {
  addIpaBatchItem,
  confirmIpaBatch,
  confirmItemEvidence,
  createIpaBatch,
  discardIpaBatch,
  removeIpaBatchItem,
  removeItemEvidence,
  requestItemEvidence,
  updateIpaBatchItem,
} from "../services/ipa-batches.actions";
import type { IpaBatchItemInput } from "../validations/ipa-batch.schema";

export function useCreateIpaBatch() {
  const router = useRouter();
  return useMutation({
    mutationFn: (assemblyId: string) => unwrapAction(createIpaBatch({ assemblyId })),
    onSuccess: (batch) => router.push(ipaBatchRoute(batch.id)),
    onError: notifyError,
  });
}

/** Mutaciones del listado en borrador: cada una refresca la vista previa. */
export function useIpaBatchMutations(batchId: string) {
  const router = useRouter();
  const refreshed = (message?: string) => () => {
    if (message) toast.success(message);
    router.refresh();
  };
  return {
    add: useMutation({
      mutationFn: (input: IpaBatchItemInput) => unwrapAction(addIpaBatchItem(batchId, input)),
      onSuccess: refreshed("Unidad agregada al listado."),
      onError: notifyError,
    }),
    update: useMutation({
      mutationFn: ({ itemId, reason }: { itemId: string; reason: string }) =>
        unwrapAction(updateIpaBatchItem(batchId, itemId, reason)),
      onSuccess: refreshed("Motivo actualizado."),
      onError: notifyError,
    }),
    remove: useMutation({
      mutationFn: (itemId: string) => unwrapAction(removeIpaBatchItem(batchId, itemId)),
      onSuccess: refreshed("Unidad quitada del listado."),
      onError: notifyError,
    }),
    removeEvidence: useMutation({
      mutationFn: (itemId: string) => unwrapAction(removeItemEvidence(batchId, itemId)),
      onSuccess: refreshed("Prueba quitada."),
      onError: notifyError,
    }),
    discard: useMutation({
      mutationFn: () => unwrapAction(discardIpaBatch(batchId)),
      onSuccess: () => {
        toast.success("Listado descartado.");
        router.push(TENANT_ROUTES.sanctions);
      },
      onError: notifyError,
    }),
    confirm: useMutation({
      mutationFn: () => unwrapAction(confirmIpaBatch(batchId)),
      onSuccess: ({ processes }) => {
        toast.success(
          `Se abrieron ${processes.length} expedientes y se enviaron las citaciones a descargos.`,
        );
        router.refresh();
      },
      onError: notifyError,
    }),
  };
}

/** Pasos de subida de la prueba de una unidad del listado. */
export const itemEvidenceSteps = (
  batchId: string,
  itemId: string,
  file: File,
): DirectUploadSteps<{ id: string; uploadUrl: string; contentType: string }> => ({
  request: () => requestItemEvidence(batchId, itemId, declaredFile(file)),
  confirm: () => confirmItemEvidence(batchId, itemId),
  cancel: () => removeItemEvidence(batchId, itemId),
});
