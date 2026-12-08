"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useUpdatePropertyValues } from "../hooks/use-property-mutations.hooks";
import type { Property } from "../types/property.types";
import {
  type PropertyValuesFormValues,
  type PropertyValuesInput,
  propertyValuesSchema,
} from "../validations/property.schema";

const COEFFICIENT_HINT = "Opcional. Porcentaje de copropiedad, p. ej. 0,8532. Déjalo vacío si aún no lo tienes.";
const MONTHLY_FEE_HINT = "Opcional. Expensa común mensual en pesos, sin decimales, p. ej. 350.000. Déjala vacía si aún no la tienes.";
const FORM_ID = "property-values-form";

const asText = (value: number | null) => (value === null ? "" : String(value));

const formValues = ({ coefficient, monthlyFee }: Pick<Property, "coefficient" | "monthlyFee">): PropertyValuesFormValues => ({
  coefficient: asText(coefficient),
  monthlyFee: asText(monthlyFee),
});

/**
 * Registro o corrección del coeficiente y la expensa común del inmueble.
 * La ubicación es de la estructura del conjunto y no se edita aquí; `label` ya viene nombrada.
 */
export function PropertyFormDialog({ property, label }: { property: Property; label: string }) {
  const [open, setOpen] = useState(false);
  const save = useUpdatePropertyValues(property);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PropertyValuesFormValues, unknown, PropertyValuesInput>({
    resolver: zodResolver(propertyValuesSchema),
    defaultValues: formValues(property),
  });

  function changeOpen(next: boolean) {
    if (save.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      save.reset();
    }
  }

  function submit(values: PropertyValuesInput) {
    save.mutate(values, {
      onSuccess: (saved) => {
        setOpen(false);
        save.reset();
        reset(formValues(saved));
      },
    });
  }

  const hasValues = property.coefficient !== null || property.monthlyFee !== null;

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Pencil data-icon="inline-start" aria-hidden="true" />
        {hasValues ? "Editar coeficiente y expensa común" : "Registrar coeficiente y expensa común"}
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!save.isPending}>
          <DialogHeader>
            <DialogTitle>Coeficiente y expensa común de {label}</DialogTitle>
            <DialogDescription>
              La ubicación del inmueble viene de la estructura del conjunto que registra ZEWA.
            </DialogDescription>
          </DialogHeader>
          <form id={FORM_ID} noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
            <FormAlert message={save.error?.message} />
            <FormField
              id="coefficient"
              label="Coeficiente (%)"
              error={errors.coefficient?.message}
              hint={COEFFICIENT_HINT}
            >
              <Input
                {...fieldA11y("coefficient", errors.coefficient?.message, COEFFICIENT_HINT)}
                inputMode="decimal"
                {...register("coefficient")}
              />
            </FormField>
            <FormField
              id="monthlyFee"
              label="Expensa común (pesos)"
              error={errors.monthlyFee?.message}
              hint={MONTHLY_FEE_HINT}
            >
              <Input
                {...fieldA11y("monthlyFee", errors.monthlyFee?.message, MONTHLY_FEE_HINT)}
                inputMode="numeric"
                {...register("monthlyFee")}
              />
            </FormField>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={save.isPending} />}>
              Cancelar
            </DialogClose>
            <Button type="submit" form={FORM_ID} disabled={save.isPending || !isDirty}>
              {save.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
