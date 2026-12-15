"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateClient } from "../../hooks/use-client-mutations.hooks";
import { type CreateClientInput, createClientSchema } from "../../validations/client.schema";
import { ClientCreatedSummary } from "../client-created-summary";
import { ClientIdentityFields } from "./client-identity-fields";
import { FormActions, FormSection } from "@/components/shared/form-layout";
import { LogoField } from "@/components/shared/logo-field";
import { ContextDocumentsFields } from "./context-documents-fields";
import { DocumentFileField } from "@/components/shared/document-file-field";
import { CSV_ACCEPT_ATTRIBUTE } from "@/lib/forms/csv-import";
import { newStructureTemplateHref, structureHint } from "../../content/structure-import";
import { UnitLocationSchemeFields } from "@/domains/property-structure/components/unit-location-scheme-fields";
import {
  DEFAULT_UNIT_LOCATION_SCHEME,
  lowerLabel,
  pluralLabel,
} from "@/domains/property-structure/content/unit-location";
import { unitLocationSchemeInput } from "@/lib/forms/unit-location-scheme";
import { parkingsPerUnitInput } from "@/lib/forms/parkings-per-unit";
import { ParkingsPerUnitField } from "./parkings-per-unit-field";

const EMAIL_HINT = "Recibirá la invitación para activar su cuenta de administrador.";

export function CreateClientForm() {
  const createClient = useCreateClient();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateClientInput>({
    resolver: zodResolver(createClientSchema),
    defaultValues: {
      name: "",
      taxId: "",
      code: "",
      administratorEmail: "",
      documents: [],
      location: unitLocationSchemeInput(DEFAULT_UNIT_LOCATION_SCHEME),
      parkingsPerUnit: parkingsPerUnitInput(),
    },
  });
  const location = useWatch({ control, name: "location" });
  const parkingsPerUnit = useWatch({ control, name: "parkingsPerUnit" });

  if (createClient.data) {
    return (
      <ClientCreatedSummary
        result={createClient.data}
        onCreateAnother={() => {
          reset();
          createClient.reset();
        }}
      />
    );
  }

  const pending = createClient.isPending;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => createClient.mutate(values))}
      className="flex flex-col gap-6"
    >
      <FormAlert message={createClient.error?.message} />

      <FormSection title="Datos del conjunto">
        <ClientIdentityFields register={register} control={control} errors={errors} />
        <Controller
          control={control}
          name="logo"
          render={({ field, fieldState }) => (
            <LogoField
              file={field.value}
              onFileChange={field.onChange}
              error={fieldState.error?.message}
              disabled={pending}
            />
          )}
        />
      </FormSection>

      <FormSection title="Estructura del conjunto">
        <UnitLocationSchemeFields control={control} errors={errors.location} disabled={pending} />
        <ParkingsPerUnitField
          registration={register("parkingsPerUnit")}
          error={errors.parkingsPerUnit?.message}
          disabled={pending}
        />
        <p className="text-sm text-ink-soft">
          Las unidades del conjunto crean sus inmuebles y son la única fuente de los selectores de unidad. Opcionalmente,
          cada fila puede traer el coeficiente y la expensa común de la unidad y el número y coeficiente de cada
          parqueadero; el administrador del conjunto podrá editarlos después. La plantilla usa
          los nombres y la cantidad de parqueaderos elegidos arriba.{" "}
          <a
            href={newStructureTemplateHref(location, parkingsPerUnit)}
            className="font-medium text-petrol underline-offset-4 hover:underline"
          >
            Descargar plantilla
          </a>
        </p>
        <Controller
          control={control}
          name="structure"
          render={({ field, fieldState }) => (
            <DocumentFileField
              label={`Archivo de ${lowerLabel(pluralLabel(location.unitLabel || "Unidad"))}`}
              hint={structureHint(location, parkingsPerUnit)}
              placeholder="Elige el archivo .csv"
              accept={CSV_ACCEPT_ATTRIBUTE}
              file={field.value}
              onFileChange={field.onChange}
              error={fieldState.error?.message}
              disabled={pending}
            />
          )}
        />
      </FormSection>

      <FormSection title="Documentos de contexto para el agente de IA">
        <ContextDocumentsFields
          control={control}
          register={register}
          errors={errors}
          disabled={pending}
        />
      </FormSection>

      <FormSection title="Administrador">
        <FormField
          id="administratorEmail"
          label="Correo del administrador"
          error={errors.administratorEmail?.message}
          hint={EMAIL_HINT}
        >
          <Input
            {...fieldA11y("administratorEmail", errors.administratorEmail?.message, EMAIL_HINT)}
            type="email"
            autoComplete="off"
            {...register("administratorEmail")}
          />
        </FormField>
      </FormSection>

      <FormActions cancelHref="/admin/clients">
        <Button type="submit" disabled={pending}>
          {pending ? "Creando cliente…" : "Crear cliente y enviar invitación"}
        </Button>
      </FormActions>
    </form>
  );
}
