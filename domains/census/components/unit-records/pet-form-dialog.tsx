"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { PET_KIND_LABELS } from "../../content/unit-record-labels";
import { useSavePet } from "../../hooks/use-unit-record-mutations.hooks";
import { PET_KINDS, type Pet, type PetKind } from "../../types/unit-records.types";
import { PET_LIMITS, type PetFormValues, type PetInput, petSchema } from "../../validations/unit-records.schema";
import { RecordFormDialog } from "./record-form-dialog";
import { useRecordDialog } from "./use-record-dialog";

const KIND_CHOICES = PET_KINDS.map((value) => ({ value, label: PET_KIND_LABELS[value] }));
const QUANTITY_HINT = "Varias de la misma clase en un solo registro (p. ej. peces).";

type PetFormDialogProps = { propertyId: string; pet?: never } | { pet: Pet; propertyId?: never };

const valuesOf = (pet?: Pet): PetFormValues => ({
  kind: pet?.kind ?? ("" as PetKind),
  breed: pet?.breed ?? "",
  name: pet?.name ?? "",
  quantity: String(pet?.quantity ?? 1),
});

/** Alta de una mascota en la unidad o edición de una registrada. */
export function PetFormDialog({ propertyId, pet }: PetFormDialogProps) {
  const formId = pet ? `pet-${pet.id}` : "pet-new";
  const save = useSavePet(pet ? { id: pet.id } : { propertyId });
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PetFormValues, unknown, PetInput>({
    resolver: zodResolver(petSchema),
    defaultValues: valuesOf(pet),
  });
  const dialog = useRecordDialog(reset, save);
  const ids = {
    kind: `${formId}-kind`,
    name: `${formId}-name`,
    breed: `${formId}-breed`,
    quantity: `${formId}-quantity`,
  };

  return (
    <RecordFormDialog
      editing={Boolean(pet)}
      noun="mascota"
      description="Mascota de las personas que habitan la unidad."
      formId={formId}
      open={dialog.open}
      onOpenChange={dialog.onOpenChange}
      pending={save.isPending}
      error={save.error?.message}
      canSubmit={isDirty}
      onSubmit={handleSubmit((values) =>
        save.mutate(values, { onSuccess: (saved) => dialog.closeWith(pet ? valuesOf(saved as Pet) : undefined) }),
      )}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={ids.kind} label="Tipo" error={errors.kind?.message}>
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <ChoiceSelect<PetKind>
                id={ids.kind}
                choices={KIND_CHOICES}
                value={field.value || null}
                onChange={field.onChange}
                placeholder="Elegir tipo"
                error={errors.kind?.message}
              />
            )}
          />
        </FormField>
        <FormField id={ids.name} label="Nombre" error={errors.name?.message}>
          <Input {...fieldA11y(ids.name, errors.name?.message)} maxLength={PET_LIMITS.name} autoComplete="off" {...register("name")} />
        </FormField>
        <FormField id={ids.breed} label="Raza o especie" error={errors.breed?.message}>
          <Input {...fieldA11y(ids.breed, errors.breed?.message)} maxLength={PET_LIMITS.breed} autoComplete="off" {...register("breed")} />
        </FormField>
        <FormField id={ids.quantity} label="Cantidad" error={errors.quantity?.message} hint={QUANTITY_HINT}>
          <Input
            {...fieldA11y(ids.quantity, errors.quantity?.message, QUANTITY_HINT)}
            type="number"
            min={1}
            max={PET_LIMITS.maxQuantity}
            inputMode="numeric"
            {...register("quantity")}
          />
        </FormField>
      </div>
    </RecordFormDialog>
  );
}
