"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import {
  createCatalogCapability,
  removeCatalogCapability,
  setCatalogRoleCapabilities,
  updateCatalogCapability,
  updateCatalogRole,
} from "../services/authorization-catalog.actions";
import type { CatalogCapability } from "../types/authorization-catalog.types";
import type { CapabilityFormInput, RoleFormInput } from "../validations/authorization-catalog.schema";

export function useUpdateCatalogRole(code: string) {
  return useMutation({
    mutationFn: (values: RoleFormInput) => unwrapAction(updateCatalogRole(code, values)),
    onSuccess: (role) => toast.success(`Guardamos los datos del rol ${role.name}.`),
    onError: notifyError,
  });
}

export function useSetRoleCapabilities(code: string) {
  return useMutation({
    mutationFn: (capabilityIds: string[]) => unwrapAction(setCatalogRoleCapabilities(code, capabilityIds)),
    onSuccess: (role) =>
      toast.success(`${role.name} quedó con ${role.capabilityCount} capacidades. Aplica desde la siguiente petición.`),
    onError: notifyError,
  });
}

/** Crea si no recibe capacidad; si la recibe, la edita. */
export function useSaveCatalogCapability(capability?: CatalogCapability) {
  return useMutation({
    mutationFn: (values: CapabilityFormInput) =>
      unwrapAction(
        capability ? updateCatalogCapability(capability.id, values) : createCatalogCapability(values),
      ),
    onSuccess: (saved) =>
      toast.success(capability ? `Actualizamos «${saved.name}».` : `Creamos la capacidad «${saved.name}».`),
    onError: notifyError,
  });
}

export function useRemoveCatalogCapability(capability: CatalogCapability) {
  return useMutation({
    mutationFn: () => unwrapAction(removeCatalogCapability(capability.id)),
    onSuccess: () => toast.success(`Eliminamos la capacidad «${capability.name}».`),
    onError: notifyError,
  });
}
