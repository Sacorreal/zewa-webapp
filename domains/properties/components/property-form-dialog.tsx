"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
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
import { useSaveProperty } from "../hooks/use-property-mutations.hooks";
import type { Property } from "../types/property.types";
import {
  PROPERTY_CODE_MAX_LENGTH,
  type PropertyFormValues,
  type PropertyInput,
  propertySchema,
} from "../validations/property.schema";

const COEFFICIENT_HINT = "Porcentaje de copropiedad. Ej.: 0,8532";
const FORM_ID = "property-form";

const emptyValues: PropertyFormValues = { tower: "", unit: "", coefficient: "" };

/** Alta o edición de un inmueble (torre, apartamento y coeficiente). */
export function PropertyFormDialog({ property }: { property?: Property }) {
  const [open, setOpen] = useState(false);
  const save = useSaveProperty(property);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PropertyFormValues, unknown, PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: property
      ? { tower: property.tower, unit: property.unit, coefficient: String(property.coefficient) }
      : emptyValues,
  });

  function changeOpen(next: boolean) {
    if (save.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      save.reset();
    }
  }

  function submit(values: PropertyInput) {
    save.mutate(values, {
      onSuccess: (saved) => {
        setOpen(false);
        save.reset();
        reset(
          property
            ? { tower: saved.tower, unit: saved.unit, coefficient: String(saved.coefficient) }
            : emptyValues,
        );
      },
    });
  }

  return (
    <>
      {property ? (
        <Button variant="outline" onClick={() => setOpen(true)}>
          <Pencil data-icon="inline-start" aria-hidden="true" />
          Editar
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Nuevo inmueble
        </Button>
      )}
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!save.isPending}>
          <DialogHeader>
            <DialogTitle>{property ? "Editar inmueble" : "Nuevo inmueble"}</DialogTitle>
            <DialogDescription>
              Torre y apartamento identifican el inmueble dentro del conjunto.
            </DialogDescription>
          </DialogHeader>
          <form
            id={FORM_ID}
            noValidate
            onSubmit={handleSubmit(submit)}
            className="flex flex-col gap-4"
          >
            <FormAlert message={save.error?.message} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="tower" label="Torre" error={errors.tower?.message}>
                <Input
                  {...fieldA11y("tower", errors.tower?.message)}
                  maxLength={PROPERTY_CODE_MAX_LENGTH}
                  {...register("tower")}
                />
              </FormField>
              <FormField id="unit" label="Apartamento" error={errors.unit?.message}>
                <Input
                  {...fieldA11y("unit", errors.unit?.message)}
                  maxLength={PROPERTY_CODE_MAX_LENGTH}
                  {...register("unit")}
                />
              </FormField>
            </div>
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
