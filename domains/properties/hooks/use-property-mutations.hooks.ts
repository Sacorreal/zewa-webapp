"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { propertyLabel } from "../content/property-labels";
import { createProperty, deleteProperty, updateProperty } from "../services/properties.actions";
import type { Property, PropertyOccupancy } from "../types/property.types";
import type { PropertyInput } from "../validations/property.schema";

/** Crea un inmueble o, si se recibe, edita el existente conservando su ocupación. */
export function useSaveProperty(property?: Property) {
  return useMutation({
    mutationFn: (input: PropertyInput) =>
      unwrapAction(
        property
          ? updateProperty(property.id, { ...input, occupancy: property.occupancy ?? undefined })
          : createProperty(input),
      ),
    onSuccess: (saved) =>
      toast.success(`${propertyLabel(saved)} ${property ? "actualizado" : "registrado"}.`),
    onError: notifyError,
  });
}

export function useChangeOccupancy(property: Property) {
  return useMutation({
    mutationFn: (occupancy: PropertyOccupancy) =>
      unwrapAction(
        updateProperty(property.id, {
          tower: property.tower,
          unit: property.unit,
          coefficient: property.coefficient,
          occupancy,
        }),
      ),
    onSuccess: () => toast.success("Ocupación actualizada."),
    onError: notifyError,
  });
}

export function useDeleteProperty(property: Property) {
  const router = useRouter();

  return useMutation({
    mutationFn: () => unwrapAction(deleteProperty(property.id)),
    onSuccess: () => {
      toast.success(`${propertyLabel(property)} eliminado.`);
      router.push(TENANT_ROUTES.properties);
    },
    onError: notifyError,
  });
}
