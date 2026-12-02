"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { sanctionTypeLabel } from "../content/sanction-labels";
import { configureSanctionNumbering } from "../services/sanction-processes.actions";
import type { NumberingRequest } from "../validations/sanction-process.schema";

export function useConfigureSanctionNumbering() {
  return useMutation({
    mutationFn: (input: NumberingRequest) => unwrapAction(configureSanctionNumbering(input)),
    onSuccess: (numbering) =>
      toast.success(
        `El próximo proceso de ${sanctionTypeLabel(numbering.type)} tendrá el consecutivo ${numbering.nextNumber}.`,
      ),
    onError: notifyError,
  });
}
