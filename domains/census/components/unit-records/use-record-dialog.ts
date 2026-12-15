"use client";

import { useState } from "react";
import type { FieldValues, UseFormReset } from "react-hook-form";

/** Apertura del diálogo de un registro: al cerrarse descarta lo escrito y el error de la mutación. */
export function useRecordDialog<T extends FieldValues>(
  reset: UseFormReset<T>,
  mutation: { isPending: boolean; reset: () => void },
) {
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    if (mutation.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      mutation.reset();
    }
  }

  /** Tras guardar: cierra y deja el formulario con `values` (los guardados, o vacío en un alta). */
  function closeWith(values?: T) {
    setOpen(false);
    mutation.reset();
    reset(values);
  }

  return { open, onOpenChange, closeWith };
}
