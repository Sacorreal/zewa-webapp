"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { updateProperty } from "../services/properties.actions";
import type { Property, PropertyOccupancy } from "../types/property.types";
import type { CoefficientInput } from "../validations/property.schema";

export function useUpdateCoefficient(property: Property) {
  return useMutation({
    mutationFn: ({ coefficient }: CoefficientInput) => unwrapAction(updateProperty(property.id, { coefficient })),
    onSuccess: () => toast.success("Coeficiente actualizado."),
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
