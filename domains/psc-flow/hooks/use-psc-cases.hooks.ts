"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { declaredFile } from "@/lib/uploads/direct-upload.client";
import type { DirectUploadSteps } from "@/lib/uploads/use-direct-upload.hooks";
import {
  confirmPscEvidence,
  getPscUnit,
  registerPscCase,
  removePscEvidence,
  requestPscEvidence,
  updatePscCase,
  updatePscEvidence,
  voidPscCase,
} from "../services/psc-cases.actions";
import type { PscEvidenceTarget } from "../types/psc-case.types";
import type {
  PscEvidenceDetailsInput,
  PscIncidentInput,
  RegisterPscCaseInput,
} from "../validations/psc-case.schema";

/** Datos de la unidad elegida; sin unidad no consulta. */
export function usePscUnit(propertyId: string | null) {
  return useQuery({
    queryKey: ["psc-unit", propertyId],
    queryFn: () => unwrapAction(getPscUnit(propertyId!)),
    enabled: Boolean(propertyId),
  });
}

/** Registra el hecho y lleva a su ficha, donde se cargan las pruebas. */
export function useRegisterPscCase() {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: RegisterPscCaseInput) => unwrapAction(registerPscCase(input)),
    onSuccess: ({ id, code }) => {
      toast.success(`Proceso ${code} registrado. Ahora carga las pruebas del hecho.`);
      router.push(sanctionRoute(id));
    },
    onError: notifyError,
  });
}

export function useUpdatePscCase(processId: string) {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: PscIncidentInput) => unwrapAction(updatePscCase(processId, input)),
    onSuccess: () => {
      toast.success("Datos del hecho actualizados.");
      router.push(sanctionRoute(processId));
    },
    onError: notifyError,
  });
}

export function useVoidPscCase(processId: string) {
  return useMutation({
    mutationFn: (reason: string) => unwrapAction(voidPscCase(processId, reason)),
    onSuccess: () => toast.success("Proceso anulado. Su número no se reutiliza."),
  });
}

export function useUpdatePscEvidence(processId: string) {
  return useMutation({
    mutationFn: ({ id, details }: { id: string; details: PscEvidenceDetailsInput }) =>
      unwrapAction(updatePscEvidence(processId, id, details)),
    onSuccess: () => toast.success("Prueba actualizada."),
    onError: notifyError,
  });
}

export function useRemovePscEvidence(processId: string) {
  return useMutation({
    mutationFn: (attachmentId: string) => unwrapAction(removePscEvidence(processId, attachmentId)),
    onSuccess: () => toast.success("Prueba quitada del expediente."),
    onError: notifyError,
  });
}

/** Reservar → `PUT` al storage → confirmar una prueba con su tipo y descripción. */
export const pscEvidenceSteps = (
  processId: string,
  details: PscEvidenceDetailsInput,
  file: File,
): DirectUploadSteps<PscEvidenceTarget> => ({
  request: () => requestPscEvidence(processId, { ...details, ...declaredFile(file) }),
  confirm: ({ id }) => confirmPscEvidence(processId, id),
  cancel: ({ id }) => removePscEvidence(processId, id),
});
