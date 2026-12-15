"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/actions/action-result";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import {
  addPet,
  addVehicle,
  removePet,
  removeVehicle,
  updatePet,
  updateVehicle,
} from "../services/unit-records.actions";
import type { PetInput, VehicleInput } from "../validations/unit-records.schema";

/** Alta o edición según haya `id`; el mensaje nombra el registro guardado. */
function useSaveRecord<I, T>(
  save: (input: I) => Promise<ActionResult<T>>,
  successMessage: string,
) {
  return useMutation({
    mutationFn: (input: I) => unwrapAction(save(input)),
    onSuccess: () => toast.success(successMessage),
    onError: notifyError,
  });
}

export function useSaveVehicle(target: { propertyId: string } | { id: string }) {
  return useSaveRecord<VehicleInput, unknown>(
    (input) => ("id" in target ? updateVehicle(target.id, input) : addVehicle(target.propertyId, input)),
    "id" in target ? "Vehículo actualizado." : "Vehículo registrado.",
  );
}

export function useSavePet(target: { propertyId: string } | { id: string }) {
  return useSaveRecord<PetInput, unknown>(
    (input) => ("id" in target ? updatePet(target.id, input) : addPet(target.propertyId, input)),
    "id" in target ? "Mascota actualizada." : "Mascota registrada.",
  );
}

export function useRemoveVehicle(id: string) {
  return useSaveRecord<void, null>(() => removeVehicle(id), "Vehículo retirado.");
}

export function useRemovePet(id: string) {
  return useSaveRecord<void, null>(() => removePet(id), "Mascota retirada.");
}
