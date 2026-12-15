"use client";

import { Car } from "lucide-react";
import { VEHICLE_KIND_LABELS, vehicleDescription } from "../../content/unit-record-labels";
import { useRemoveVehicle } from "../../hooks/use-unit-record-mutations.hooks";
import type { Vehicle } from "../../types/unit-records.types";
import { RemoveRecordButton } from "./remove-record-button";
import { UnitRecordItem, UnitRecordsSection } from "./unit-records-section";
import { VehicleFormDialog } from "./vehicle-form-dialog";

/** Vehículos de la unidad (cero o más), con alta, edición y retiro. */
export function VehiclesSection({ propertyId, vehicles }: { propertyId: string; vehicles: Vehicle[] }) {
  return (
    <UnitRecordsSection
      id="unit-vehicles"
      title="Vehículos"
      icon={Car}
      count={vehicles.length}
      action={<VehicleFormDialog propertyId={propertyId} />}
      emptyText="La unidad no tiene vehículos registrados."
    >
      {vehicles.map((vehicle) => (
        <UnitRecordItem
          key={vehicle.id}
          actions={
            <>
              <VehicleFormDialog vehicle={vehicle} />
              <RemoveVehicleButton vehicle={vehicle} />
            </>
          }
        >
          <span className="flex flex-wrap items-center gap-2 font-medium text-navy">
            {VEHICLE_KIND_LABELS[vehicle.kind]}
            {vehicle.plate && (
              <span className="rounded border border-line px-1.5 font-mono text-sm tracking-wider">{vehicle.plate}</span>
            )}
          </span>
          <span className="text-xs text-ink-soft">{vehicleDescription(vehicle)}</span>
        </UnitRecordItem>
      ))}
    </UnitRecordsSection>
  );
}

function RemoveVehicleButton({ vehicle }: { vehicle: Vehicle }) {
  const remove = useRemoveVehicle(vehicle.id);
  const name = [VEHICLE_KIND_LABELS[vehicle.kind].toLowerCase(), vehicle.plate].filter(Boolean).join(" ");
  return (
    <RemoveRecordButton
      label={`Retirar ${name}`}
      title="Retirar vehículo"
      description={`El ${name} dejará de figurar en el censo de esta unidad.`}
      pending={remove.isPending}
      onConfirm={(done) => remove.mutate(undefined, { onSuccess: done })}
    />
  );
}
