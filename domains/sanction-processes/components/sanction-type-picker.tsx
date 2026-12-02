"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { FormActions, FormSection } from "@/components/shared/form-layout";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sanctionFlowRoute, TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { SANCTION_TYPE_INFO, sanctionTypeLabel } from "../content/sanction-labels";
import { SANCTION_PROCESS_TYPES } from "../types/sanction-process.types";
import {
  type SanctionTypePickerInput,
  sanctionTypePickerSchema,
} from "../validations/sanction-process.schema";

const FIELD_ID = "sanction-type";
const TYPE_ITEMS = SANCTION_PROCESS_TYPES.map((value) => ({ value, label: sanctionTypeLabel(value) }));

/** Selección obligatoria del tipo de proceso; cada tipo tiene su propio flujo de creación. */
export function SanctionTypePicker() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitSuccessful },
  } = useForm<SanctionTypePickerInput>({ resolver: zodResolver(sanctionTypePickerSchema) });
  const selected = useWatch({ control, name: "type" });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ type }) => router.push(sanctionFlowRoute(type)))}
      className="flex max-w-3xl flex-col gap-6"
    >
      <FormSection title="Tipo de proceso">
        <FormField id={FIELD_ID} label="¿Qué proceso deseas iniciar?" error={errors.type?.message}>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select
                items={TYPE_ITEMS}
                value={field.value ?? null}
                onValueChange={(value) => field.onChange(value)}
              >
                <SelectTrigger {...fieldA11y(FIELD_ID, errors.type?.message)} className="w-full">
                  <SelectValue placeholder="Selecciona el tipo de proceso" />
                </SelectTrigger>
                <SelectContent>
                  {TYPE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
        {selected && (
          <p className="rounded-card bg-subtle px-4 py-3 text-sm text-ink">
            {SANCTION_TYPE_INFO[selected].description}
          </p>
        )}
        <p className="text-sm text-ink-soft">
          El identificador del proceso se asigna automáticamente con la sigla del conjunto, el tipo, la
          ubicación del inmueble, el año y el consecutivo del tipo.
        </p>
      </FormSection>
      <FormActions cancelHref={TENANT_ROUTES.sanctions}>
        <Button type="submit" disabled={isSubmitSuccessful}>
          Continuar
        </Button>
      </FormActions>
    </form>
  );
}
