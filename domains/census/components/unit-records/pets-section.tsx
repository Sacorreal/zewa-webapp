"use client";

import { PawPrint } from "lucide-react";
import { PET_KIND_LABELS, petDetails, petName } from "../../content/unit-record-labels";
import { useRemovePet } from "../../hooks/use-unit-record-mutations.hooks";
import type { Pet } from "../../types/unit-records.types";
import { PetFormDialog } from "./pet-form-dialog";
import { RemoveRecordButton } from "./remove-record-button";
import { UnitRecordItem, UnitRecordsSection } from "./unit-records-section";

/** Mascotas de la unidad (cero o más), con alta, edición y retiro. */
export function PetsSection({ propertyId, pets }: { propertyId: string; pets: Pet[] }) {
  return (
    <UnitRecordsSection
      id="unit-pets"
      title="Mascotas"
      icon={PawPrint}
      count={pets.length}
      action={<PetFormDialog propertyId={propertyId} />}
      emptyText="La unidad no tiene mascotas registradas."
    >
      {pets.map((pet) => (
        <UnitRecordItem
          key={pet.id}
          actions={
            <>
              <PetFormDialog pet={pet} />
              <RemovePetButton pet={pet} />
            </>
          }
        >
          <span className="font-medium text-navy">
            {petName(pet)}
            {pet.name && <span className="font-normal text-ink-soft"> · {PET_KIND_LABELS[pet.kind]}</span>}
          </span>
          <span className="text-xs text-ink-soft">{petDetails(pet)}</span>
        </UnitRecordItem>
      ))}
    </UnitRecordsSection>
  );
}

function RemovePetButton({ pet }: { pet: Pet }) {
  const remove = useRemovePet(pet.id);
  const name = petName(pet);
  return (
    <RemoveRecordButton
      label={`Retirar mascota ${name}`}
      title="Retirar mascota"
      description={`${name} dejará de figurar en el censo de esta unidad.`}
      pending={remove.isPending}
      onConfirm={(done) => remove.mutate(undefined, { onSuccess: done })}
    />
  );
}
