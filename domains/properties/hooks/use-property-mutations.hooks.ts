"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { updateProperty } from "../services/properties.actions";
import type { Property, PropertyOccupancy } from "../types/property.types";
import type { PropertyAgencyInput, PropertyValuesInput } from "../validations/property.schema";

export function useUpdatePropertyValues(property: Property) {
  return useMutation({
    mutationFn: (values: PropertyValuesInput) => unwrapAction(updateProperty(property.id, values)),
    onSuccess: () => toast.success("Datos del inmueble actualizados."),
    onError: notifyError,
  });
}

export function useChangeOccupancy(property: Property) {
  return useMutation({
    mutationFn: (occupancy: PropertyOccupancy) => unwrapAction(updateProperty(property.id, { occupancy })),
    onSuccess: () => toast.success("Ocupación actualizada."),
    onError: notifyError,
  });
}

export function useUpdatePropertyAgency(property: Property) {
  return useMutation({
    mutationFn: (agency: PropertyAgencyInput) => unwrapAction(updateProperty(property.id, agency)),
    onSuccess: () => toast.success("Inmobiliaria actualizada."),
    onError: notifyError,
  });
}
