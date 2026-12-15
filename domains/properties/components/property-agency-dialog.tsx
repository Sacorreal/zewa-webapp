"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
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
import { useUpdatePropertyAgency } from "../hooks/use-property-mutations.hooks";
import type { Property } from "../types/property.types";
import {
  AGENCY_NAME_MAX_LENGTH,
  type PropertyAgencyFormValues,
  type PropertyAgencyInput,
  propertyAgencySchema,
} from "../validations/property.schema";

const FORM_ID = "property-agency-form";

const formValues = ({ managedByAgency, agencyName }: Pick<Property, "managedByAgency" | "agencyName">): PropertyAgencyFormValues => ({
  managedByAgency,
  agencyName: agencyName ?? "",
});

/** «Inmobiliaria SI/NO» del censo: si una inmobiliaria administra el inmueble y cuál. */
export function PropertyAgencyDialog({ property, label }: { property: Property; label: string }) {
  const [open, setOpen] = useState(false);
  const save = useUpdatePropertyAgency(property);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<PropertyAgencyFormValues, unknown, PropertyAgencyInput>({
    resolver: zodResolver(propertyAgencySchema),
    defaultValues: formValues(property),
  });
  const managed = useWatch({ control, name: "managedByAgency" });

  function changeOpen(next: boolean) {
    if (save.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      save.reset();
    }
  }

  function submit(values: PropertyAgencyInput) {
    save.mutate(values, {
      onSuccess: (saved) => {
        setOpen(false);
        save.reset();
        reset(formValues(saved));
      },
    });
  }

  return (
    <>
      <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label="Editar inmobiliaria">
        <Pencil aria-hidden="true" />
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!save.isPending}>
          <DialogHeader>
            <DialogTitle>Inmobiliaria de {label}</DialogTitle>
            <DialogDescription>Indica si una inmobiliaria administra el inmueble.</DialogDescription>
          </DialogHeader>
          <form id={FORM_ID} noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
            <FormAlert message={save.error?.message} />
            <label className="flex items-center gap-2 text-sm font-medium text-navy">
              <input type="checkbox" className="size-4 accent-petrol" {...register("managedByAgency")} />
              Lo administra una inmobiliaria
            </label>
            {managed && (
              <FormField id="agencyName" label="Nombre de la inmobiliaria" error={errors.agencyName?.message}>
                <Input
                  {...fieldA11y("agencyName", errors.agencyName?.message)}
                  maxLength={AGENCY_NAME_MAX_LENGTH}
                  autoComplete="organization"
                  {...register("agencyName")}
                />
              </FormField>
            )}
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={save.isPending} />}>Cancelar</DialogClose>
            <Button type="submit" form={FORM_ID} disabled={save.isPending || !isDirty}>
              {save.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
