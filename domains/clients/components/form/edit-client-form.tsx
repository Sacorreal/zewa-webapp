"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import { useUpdateClient } from "../../hooks/use-client-mutations.hooks";
import type { ClientSummary } from "../../types/client.types";
import { type UpdateClientInput, updateClientSchema } from "../../validations/client.schema";
import { ClientIdentityFields } from "./client-identity-fields";
import { FormActions, FormSection } from "@/components/shared/form-layout";
import { LogoField } from "@/components/shared/logo-field";
import { UnitLocationSchemeFields } from "@/domains/property-structure/components/unit-location-scheme-fields";
import { unitLocationSchemeInput } from "@/lib/forms/unit-location-scheme";
import { parkingsPerUnitInput } from "@/lib/forms/parkings-per-unit";
import { ParkingsPerUnitField } from "./parkings-per-unit-field";

const LEVELS_LOCKED =
  "El conjunto ya tiene unidades registradas: solo se pueden cambiar los nombres, no agregar ni quitar la agrupación.";

interface EditClientFormProps {
  client: ClientSummary;
  /** Con unidades registradas no se puede cambiar la cantidad de niveles de ubicación. */
  hasUnits: boolean;
}

export function EditClientForm({ client, hasUnits }: EditClientFormProps) {
  const updateClient = useUpdateClient(client.id);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<UpdateClientInput>({
    resolver: zodResolver(updateClientSchema),
    defaultValues: {
      name: client.name,
      taxId: client.taxId,
      code: client.code ?? "",
      location: unitLocationSchemeInput(client.locationScheme),
      parkingsPerUnit: parkingsPerUnitInput(client.parkingsPerUnit),
      removeLogo: false,
    },
  });

  const removeLogo = useWatch({ control, name: "removeLogo" });
  const pending = updateClient.isPending || updateClient.isSuccess;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => updateClient.mutate(values))}
      className="flex flex-col gap-6"
    >
      <FormAlert message={updateClient.error?.message} />

      <FormSection title="Datos del conjunto">
        <ClientIdentityFields register={register} control={control} errors={errors} />
        <Controller
          control={control}
          name="logo"
          render={({ field, fieldState }) => (
            <LogoField
              file={field.value}
              onFileChange={(file) => {
                field.onChange(file);
                if (file) setValue("removeLogo", false, { shouldDirty: true });
              }}
              currentUrl={client.logoUrl}
              removed={removeLogo}
              onRemove={() => setValue("removeLogo", true, { shouldDirty: true })}
              error={fieldState.error?.message}
              disabled={pending}
            />
          )}
        />
      </FormSection>

      <FormSection title="Ubicación de las unidades">
        <UnitLocationSchemeFields
          control={control}
          errors={errors.location}
          disabled={pending}
          levelsLockedReason={hasUnits ? LEVELS_LOCKED : undefined}
        />
        <ParkingsPerUnitField
          registration={register("parkingsPerUnit")}
          error={errors.parkingsPerUnit?.message}
          disabled={pending}
        />
      </FormSection>

      <FormActions cancelHref={`/admin/clients/${client.id}`}>
        <Button type="submit" disabled={pending || !isDirty}>
          {pending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </FormActions>
    </form>
  );
}
