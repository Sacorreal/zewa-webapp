"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";

interface RemoveRecordButtonProps {
  /** «Retirar vehículo ABC123». */
  label: string;
  title: string;
  description: string;
  pending: boolean;
  onConfirm: (done: () => void) => void;
}

/** Retiro de un registro de la unidad con confirmación previa. */
export function RemoveRecordButton({ label, title, description, pending, onConfirm }: RemoveRecordButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label={label}>
        <Trash2 aria-hidden="true" />
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        confirmLabel="Retirar"
        tone="destructive"
        pending={pending}
        onConfirm={() => onConfirm(() => setOpen(false))}
      />
    </>
  );
}
