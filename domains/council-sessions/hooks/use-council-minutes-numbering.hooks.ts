"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { configureCouncilMinutesNumbering } from "../services/council-sessions.actions";
import type { CouncilMinutesNumberingRequest } from "../validations/council-sessions.schema";

export function useConfigureCouncilMinutesNumbering() {
  return useMutation({
    mutationFn: (input: CouncilMinutesNumberingRequest) => unwrapAction(configureCouncilMinutesNumbering(input)),
    onSuccess: (numbering) => toast.success(`La próxima acta del Consejo será la ${numbering.nextCode}.`),
    onError: notifyError,
  });
}
