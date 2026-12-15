"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Occupant } from "@/domains/properties/types/property.types";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { occupantName } from "../content/census-labels";
import { registerOccupant, removeOccupant, updateOccupant } from "../services/census.actions";
import type { OccupantFormInput } from "../validations/occupant.schema";

/** Alta de una persona en el inmueble que se indique en cada llamada. */
export function useRegisterOccupant() {
  return useMutation({
    mutationFn: ({ propertyId, input }: { propertyId: string; input: OccupantFormInput }) =>
      unwrapAction(registerOccupant(propertyId, input)),
    onSuccess: (occupant) =>
      toast.success(`${occupantName(occupant)} quedó registrado como pendiente.`),
    onError: notifyError,
  });
}

export function useUpdateOccupant(occupantId: string) {
  return useMutation({
    mutationFn: (input: OccupantFormInput) => unwrapAction(updateOccupant(occupantId, input)),
    onSuccess: (occupant) => toast.success(`Datos de ${occupantName(occupant)} actualizados.`),
    onError: notifyError,
  });
}

export function useRemoveOccupant(occupant: Occupant) {
  return useMutation({
    mutationFn: () => unwrapAction(removeOccupant(occupant.id)),
    onSuccess: () => toast.success(`${occupantName(occupant)} fue retirado del inmueble.`),
    onError: notifyError,
  });
}
