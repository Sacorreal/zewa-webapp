"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import {
  confirmPscClassification,
  discardPscCase,
  getClassificationOptions,
  getLatestClassification,
  requestClassification,
  simulateClassification,
} from "../services/psc-classification.actions";
import type { ClassificationSelection } from "../types/psc-classification.types";
import type { ConfirmClassificationInput } from "../validations/psc-classification.schema";

const CLASSIFICATION_POLL_MS = 3_000;

/** Última clasificación del agente; se consulta de nuevo mientras está en curso. */
export function usePscClassification(processId: string) {
  const queryClient = useQueryClient();
  const key = ["psc-classification", processId];
  const query = useQuery({
    queryKey: key,
    queryFn: () => unwrapAction(getLatestClassification(processId)),
    refetchInterval: (current) => (current.state.data?.status === "RUNNING" ? CLASSIFICATION_POLL_MS : false),
  });
  const request = useMutation({
    mutationFn: () => unwrapAction(requestClassification(processId)),
    onSuccess: (classification) => {
      toast.success("El agente está clasificando el hecho. Se avisará al Consejo al terminar.");
      queryClient.setQueryData(key, classification);
    },
    onError: notifyError,
  });
  return { classification: query.data ?? null, loading: query.isLoading, request };
}

/** Catálogo de conductas de la versión de la tabla (la de la propuesta o la vigente). */
export function useClassificationOptions(processId: string, classificationId: string | null) {
  return useQuery({
    queryKey: ["psc-classification-options", processId, classificationId],
    queryFn: () => unwrapAction(getClassificationOptions(processId, classificationId)),
  });
}

/** Lo que resultaría de confirmar la conducta y los modificadores elegidos. */
export function useClassificationSimulation(processId: string, selection: ClassificationSelection | null) {
  return useQuery({
    queryKey: ["psc-classification-simulation", processId, selection],
    queryFn: () => unwrapAction(simulateClassification(processId, selection!)),
    enabled: Boolean(selection?.conductKey),
    placeholderData: keepPreviousData,
  });
}

export function useConfirmPscClassification(processId: string) {
  return useMutation({
    mutationFn: (input: ConfirmClassificationInput) => unwrapAction(confirmPscClassification(processId, input)),
    onSuccess: () => toast.success("Clasificación confirmada. Se expidió el auto de apertura."),
    onError: notifyError,
  });
}

export function useDiscardPscCase(processId: string) {
  return useMutation({
    mutationFn: (reason: string) => unwrapAction(discardPscCase(processId, reason)),
    onSuccess: () => toast.success("Proceso descartado. Su número no se reutiliza."),
  });
}
