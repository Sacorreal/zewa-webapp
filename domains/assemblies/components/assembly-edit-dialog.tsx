"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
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
import { useUpdateAssembly } from "../hooks/use-assembly-mutations.hooks";
import type { Assembly } from "../types/assembly.types";
import { type AssemblyInput, assemblySchema } from "../validations/assembly.schema";
import { AssemblyFields } from "./assembly-fields";

const FORM_ID = "assembly-edit-form";

/** Solo se muestra en borrador: después del primer documento los datos quedan fijos. */
export function AssemblyEditDialog({ assembly }: { assembly: Assembly }) {
  const [open, setOpen] = useState(false);
  const update = useUpdateAssembly(assembly.id);
  const current = { type: assembly.type, heldOn: assembly.heldOn };
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<AssemblyInput>({ resolver: zodResolver(assemblySchema), defaultValues: current });

  function changeOpen(next: boolean) {
    if (update.isPending) return;
    setOpen(next);
    if (next) reset(current);
    else update.reset();
  }

  function submit(values: AssemblyInput) {
    update.mutate(values, {
      onSuccess: () => {
        setOpen(false);
        update.reset();
      },
    });
  }

  return (
    <>
      <Button variant="outline" onClick={() => changeOpen(true)}>
        <Pencil data-icon="inline-start" aria-hidden="true" />
        Editar datos
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!update.isPending}>
          <DialogHeader>
            <DialogTitle>Editar asamblea</DialogTitle>
            <DialogDescription>
              Puedes corregir la fecha y el tipo hasta cargar el primer documento.
            </DialogDescription>
          </DialogHeader>
          <form id={FORM_ID} noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
            <FormAlert message={update.error?.message} />
            <AssemblyFields
              idPrefix="edit-assembly"
              control={control}
              register={register}
              errors={errors}
              disabled={update.isPending}
            />
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={update.isPending} />}>
              Cancelar
            </DialogClose>
            <Button type="submit" form={FORM_ID} disabled={update.isPending || !isDirty}>
              {update.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
