"use client";

import { Pencil, Plus } from "lucide-react";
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

interface RecordFormDialogProps {
  editing: boolean;
  /** Sustantivo en minúscula («vehículo», «mascota»). */
  noun: string;
  description: string;
  formId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  error?: string;
  canSubmit: boolean;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  children: React.ReactNode;
}

/** Botón y diálogo de alta o edición de un registro de la unidad; el formulario lo pone quien lo usa. */
export function RecordFormDialog({
  editing,
  noun,
  description,
  formId,
  open,
  onOpenChange,
  pending,
  error,
  canSubmit,
  onSubmit,
  children,
}: RecordFormDialogProps) {
  const title = `${editing ? "Editar" : "Agregar"} ${noun}`;
  return (
    <>
      {editing ? (
        <Button variant="ghost" size="icon-sm" onClick={() => onOpenChange(true)} aria-label={title}>
          <Pencil aria-hidden="true" />
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => onOpenChange(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {title}
        </Button>
      )}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={!pending}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
            <FormAlert message={error} />
            {children}
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={pending} />}>Cancelar</DialogClose>
            <Button type="submit" form={formId} disabled={pending || !canSubmit}>
              {pending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
