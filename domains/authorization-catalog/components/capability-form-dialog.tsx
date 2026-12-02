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
import { Textarea } from "@/components/ui/textarea";
import { CUSTOM_CAPABILITY_NOTE, SYSTEM_CAPABILITY_NOTE } from "../content/authorization-catalog.content";
import { useSaveCatalogCapability } from "../hooks/use-authorization-catalog.hooks";
import type { CatalogCapability } from "../types/authorization-catalog.types";
import { type CapabilityFormInput, capabilityFormSchema } from "../validations/authorization-catalog.schema";

const EMPTY: CapabilityFormInput = { key: "", domain: "", name: "", description: "" };

const toFormValues = (capability?: CatalogCapability): CapabilityFormInput =>
  capability
    ? {
        key: capability.key,
        domain: capability.domain,
        name: capability.name,
        description: capability.description,
      }
    : EMPTY;

/** Crear (sin `capability`) o editar una capacidad del catálogo. */
export function CapabilityFormDialog({ capability }: { capability?: CatalogCapability }) {
  const [open, setOpen] = useState(false);
  const save = useSaveCatalogCapability(capability);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CapabilityFormInput>({
    resolver: zodResolver(capabilityFormSchema),
    defaultValues: toFormValues(capability),
  });
  const keyLocked = capability?.isSystem ?? false;

  function changeOpen(next: boolean) {
    if (save.isPending) return;
    setOpen(next);
    if (!next) {
      reset(toFormValues(capability));
      save.reset();
    }
  }

  return (
    <>
      {capability ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setOpen(true)}
          aria-label={`Editar la capacidad ${capability.name}`}
        >
          <Pencil aria-hidden="true" />
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Nueva capacidad
        </Button>
      )}
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!save.isPending}>
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={handleSubmit((values) =>
              save.mutate(values, {
                onSuccess: (saved) => {
                  reset(toFormValues(capability ? saved : undefined));
                  setOpen(false);
                },
              }),
            )}
          >
            <DialogHeader>
              <DialogTitle>{capability ? "Editar capacidad" : "Nueva capacidad"}</DialogTitle>
              <DialogDescription>{keyLocked ? SYSTEM_CAPABILITY_NOTE : CUSTOM_CAPABILITY_NOTE}</DialogDescription>
            </DialogHeader>
            <FormAlert message={save.error?.message} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="capability-key" label="Clave" error={errors.key?.message}>
                <Input
                  {...fieldA11y("capability-key", errors.key?.message)}
                  className="font-mono"
                  placeholder="finanzas.reportes.view"
                  readOnly={keyLocked}
                  {...register("key")}
                />
              </FormField>
              <FormField id="capability-domain" label="Dominio" error={errors.domain?.message}>
                <Input
                  {...fieldA11y("capability-domain", errors.domain?.message)}
                  placeholder="finanzas"
                  {...register("domain")}
                />
              </FormField>
            </div>
            <FormField id="capability-name" label="Nombre" error={errors.name?.message}>
              <Input {...fieldA11y("capability-name", errors.name?.message)} {...register("name")} />
            </FormField>
            <FormField id="capability-description" label="Descripción" error={errors.description?.message}>
              <Textarea
                {...fieldA11y("capability-description", errors.description?.message)}
                rows={3}
                {...register("description")}
              />
            </FormField>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" disabled={save.isPending} />}>
                Cancelar
              </DialogClose>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Guardando…" : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
