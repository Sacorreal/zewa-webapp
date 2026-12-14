"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/actions/action-result";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import {
  updateConciliationStage,
  updateCouncilAuthority,
  updateIpaFineSetting,
} from "../services/sanction-settings.actions";
import type { SanctionScheduleView } from "../types/sanction-settings.types";
import type {
  CouncilAuthorityOutput,
  IpaFineSettingOutput,
  SanctionScheduleOutput,
} from "../validations/sanction-settings.schema";

export function useUpdateIpaFineSetting() {
  return useMutation({
    mutationFn: (input: IpaFineSettingOutput) => unwrapAction(updateIpaFineSetting(input)),
    onSuccess: () => toast.success("Valor de la sanción IPA guardado."),
    onError: notifyError,
  });
}

export function useUpdateSanctionSchedule(
  save: (input: SanctionScheduleOutput) => Promise<ActionResult<SanctionScheduleView>>,
) {
  return useMutation({
    mutationFn: (input: SanctionScheduleOutput) => unwrapAction(save(input)),
    onSuccess: () => toast.success("Cronograma guardado. Aplica a los procesos que se abran desde ahora."),
    onError: notifyError,
  });
}

export function useUpdateCouncilAuthority() {
  return useMutation({
    mutationFn: (input: CouncilAuthorityOutput) => unwrapAction(updateCouncilAuthority(input)),
    onSuccess: () => toast.success("Facultad sancionatoria del Consejo guardada."),
    onError: notifyError,
  });
}

export function useUpdateConciliationStage() {
  return useMutation({
    mutationFn: (enabled: boolean) => unwrapAction(updateConciliationStage({ enabled })),
    onSuccess: ({ enabled }) =>
      toast.success(enabled ? "Etapa de conciliación habilitada." : "Etapa de conciliación deshabilitada."),
    onError: notifyError,
  });
}
