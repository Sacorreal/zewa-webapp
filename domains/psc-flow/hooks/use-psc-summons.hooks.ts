"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { confirmPscSummons, getPscSummonsPreview } from "../services/psc-summons.actions";

const previewKey = (processId: string) => ["psc-summons-preview", processId];

/** Vista previa de la citación con la tasación calculada hoy. */
export function usePscSummonsPreview(processId: string) {
  return useQuery({
    queryKey: previewKey(processId),
    queryFn: () => unwrapAction(getPscSummonsPreview(processId)),
  });
}

export function useConfirmPscSummons(processId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unwrapAction(confirmPscSummons(processId)),
    onSuccess: () => toast.success("Valor fijado. La citación a descargos se está enviando a los responsables."),
    onError: (error) => {
      notifyError(error);
      // Un bloqueo (p. ej. sin cuota) se vuelve a mostrar en la vista previa.
      void queryClient.invalidateQueries({ queryKey: previewKey(processId) });
    },
  });
}
