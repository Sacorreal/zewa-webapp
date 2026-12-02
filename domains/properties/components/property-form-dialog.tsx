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
import { useUpdateCoefficient } from "../hooks/use-property-mutations.hooks";
import type { Property } from "../types/property.types";
import {
  type CoefficientFormValues,
  type CoefficientInput,
  coefficientSchema,
} from "../validations/property.schema";

const COEFFICIENT_HINT = "Opcional. Porcentaje de copropiedad, p. ej. 0,8532. Déjalo vacío si aún no lo tienes.";
const FORM_ID = "property-coefficient-form";

const formValues = (coefficient: number | null): CoefficientFormValues => ({
  coefficient: coefficient === null ? "" : String(coefficient),
});

/**
 * Registro o corrección del coeficiente del inmueble. La ubicación es de la
 * estructura del conjunto y no se edita aquí; `label` ya viene nombrada.
 */
export function PropertyFormDialog({ property, label }: { property: Property; label: string }) {
  const [open, setOpen] = useState(false);
  const save = useUpdateCoefficient(property);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<CoefficientFormValues, unknown, CoefficientInput>({
    resolver: zodResolver(coefficientSchema),
    defaultValues: formValues(property.coefficient),
  });

  function changeOpen(next: boolean) {
    if (save.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      save.reset();
    }
  }

  function submit(values: CoefficientInput) {
    save.mutate(values, {
      onSuccess: (saved) => {
        setOpen(false);
        save.reset();
        reset(formValues(saved.coefficient));
      },
    });
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Pencil data-icon="inline-start" aria-hidden="true" />
        {property.coefficient === null ? "Registrar coeficiente" : "Editar coeficiente"}
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!save.isPending}>
          <DialogHeader>
            <DialogTitle>Coeficiente de {label}</DialogTitle>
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
