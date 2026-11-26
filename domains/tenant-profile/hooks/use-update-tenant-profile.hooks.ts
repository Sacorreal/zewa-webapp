"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { toFormData } from "@/lib/forms/form-data";
import { updateTenantProfile } from "../services/tenant-profile.actions";
import type { TenantProfileInput } from "../validations/tenant-profile.schema";

export function useUpdateTenantProfile() {
  return useMutation({
    mutationFn: ({ logo, removeLogo, ...fields }: TenantProfileInput) =>
      unwrapAction(updateTenantProfile(toFormData({ ...fields, logo, removeLogo: String(removeLogo) }))),
    onSuccess: () => toast.success("Perfil del conjunto actualizado."),
    onError: notifyError,
  });
}
