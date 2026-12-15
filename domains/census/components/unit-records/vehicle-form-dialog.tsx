"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { VEHICLE_KIND_LABELS } from "../../content/unit-record-labels";
import { useSaveVehicle } from "../../hooks/use-unit-record-mutations.hooks";
import { VEHICLE_KINDS, type Vehicle, type VehicleKind } from "../../types/unit-records.types";
import {
  VEHICLE_LIMITS,
  type VehicleFormValues,
  type VehicleInput,
  vehicleSchema,
} from "../../validations/unit-records.schema";
import { RecordFormDialog } from "./record-form-dialog";
import { useRecordDialog } from "./use-record-dialog";

const KIND_CHOICES = VEHICLE_KINDS.map((value) => ({ value, label: VEHICLE_KIND_LABELS[value] }));
const PLATE_HINT = "Obligatoria para carros, motos y camionetas; única en el conjunto.";

type VehicleFormDialogProps = { propertyId: string; vehicle?: never } | { vehicle: Vehicle; propertyId?: never };

const valuesOf = (vehicle?: Vehicle): VehicleFormValues => ({
  kind: vehicle?.kind ?? ("" as VehicleKind),
  brand: vehicle?.brand ?? "",
  model: vehicle?.model ?? "",
  color: vehicle?.color ?? "",
  plate: vehicle?.plate ?? "",
});

const TEXT_FIELDS = [
  { name: "brand", label: "Marca", maxLength: VEHICLE_LIMITS.brand },
  { name: "model", label: "Modelo (línea o año)", maxLength: VEHICLE_LIMITS.model },
  { name: "color", label: "Color", maxLength: VEHICLE_LIMITS.color },
] as const;

/** Alta de un vehículo en la unidad o edición de uno registrado. */
export function VehicleFormDialog({ propertyId, vehicle }: VehicleFormDialogProps) {
  const formId = vehicle ? `vehicle-${vehicle.id}` : "vehicle-new";
  const save = useSaveVehicle(vehicle ? { id: vehicle.id } : { propertyId });
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<VehicleFormValues, unknown, VehicleInput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: valuesOf(vehicle),
  });
  const dialog = useRecordDialog(reset, save);
  const kindId = `${formId}-kind`;
  const plateId = `${formId}-plate`;

  return (
    <RecordFormDialog
      editing={Boolean(vehicle)}
      noun="vehículo"
      description="Vehículo de las personas que habitan la unidad."
      formId={formId}
      open={dialog.open}
      onOpenChange={dialog.onOpenChange}
      pending={save.isPending}
      error={save.error?.message}
      canSubmit={isDirty}
      onSubmit={handleSubmit((values) =>
        save.mutate(values, { onSuccess: (saved) => dialog.closeWith(vehicle ? valuesOf(saved as Vehicle) : undefined) }),
      )}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={kindId} label="Clase" error={errors.kind?.message}>
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <ChoiceSelect<VehicleKind>
                id={kindId}
                choices={KIND_CHOICES}
                value={field.value || null}
                onChange={field.onChange}
                placeholder="Elegir clase"
                error={errors.kind?.message}
              />
            )}
          />
        </FormField>
        <FormField id={plateId} label="Placa" error={errors.plate?.message} hint={PLATE_HINT}>
          <Input
            {...fieldA11y(plateId, errors.plate?.message, PLATE_HINT)}
            autoComplete="off"
            className="uppercase"
            {...register("plate")}
          />
        </FormField>
        {TEXT_FIELDS.map(({ name, label, maxLength }) => {
          const id = `${formId}-${name}`;
          return (
            <FormField key={name} id={id} label={label} error={errors[name]?.message}>
              <Input {...fieldA11y(id, errors[name]?.message)} maxLength={maxLength} autoComplete="off" {...register(name)} />
            </FormField>
          );
        })}
      </div>
    </RecordFormDialog>
  );
}
