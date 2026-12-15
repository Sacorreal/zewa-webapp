"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { RELATION_LABELS } from "@/domains/properties/content/property-labels";
import type { Occupant, PropertyRelation } from "@/domains/properties/types/property.types";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { occupantName } from "../content/census-labels";
import { registerOccupant, removeOccupant, updateOccupant } from "../services/census.actions";
import { type OccupantFormInput, occupantFormValuesOf } from "../validations/occupant.schema";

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

/**
 * Registra en el inmueble, con otra relación y en un solo paso, a personas que
 * ya figuran en él (p. ej. los propietarios que también residen): reutiliza sus
 * datos del censo. Se registran en orden y se detiene en el primer error.
 */
export function useCopyOccupantsAs(propertyId: string, relation: PropertyRelation) {
  const label = RELATION_LABELS[relation].singular.toLowerCase();
  return useMutation({
    mutationFn: async (sources: Occupant[]) => {
      const registered: Occupant[] = [];
      for (const source of sources) {
        registered.push(
          await unwrapAction(registerOccupant(propertyId, occupantFormValuesOf(source, relation))),
        );
      }
      return registered;
    },
    onSuccess: (registered) =>
      toast.success(
        registered.length === 1
          ? `${occupantName(registered[0])} quedó registrado también como ${label}.`
          : `${registered.length} personas quedaron registradas también como ${label}.`,
      ),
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
