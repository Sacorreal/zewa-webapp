"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { formatPesos } from "@/lib/format";
import { removeMinimumWage, setMinimumWage } from "../services/platform-context.actions";
import type { MinimumWageValues } from "../validations/minimum-wage.schema";

export function useSetMinimumWage() {
  return useMutation({
    mutationFn: (values: MinimumWageValues) => unwrapAction(setMinimumWage(values)),
    onSuccess: ({ year, amount }) => toast.success(`Guardamos el SMMLV de ${year}: ${formatPesos(amount)}.`),
    onError: notifyError,
  });
}

export function useRemoveMinimumWage(year: number) {
  return useMutation({
    mutationFn: () => unwrapAction(removeMinimumWage(year)),
    onSuccess: () => toast.success(`Eliminamos el SMMLV de ${year}.`),
    onError: notifyError,
  });
}
