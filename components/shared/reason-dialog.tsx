"use client";

import { useId, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";

const REASON_MAX_LENGTH = 500;

interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "default" | "destructive";
  pending?: boolean;
  error?: string;
  onConfirm: (reason: string) => void;
}

/** Confirmación de una acción que queda auditada con su motivo (obligatorio). */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  tone = "default",
  pending = false,
  error,
  onConfirm,
}: ReasonDialogProps) {
  const id = useId();
  const [reason, setReason] = useState("");
  const trimmed = reason.trim();

  function changeOpen(next: boolean) {
    if (pending) return;
    onOpenChange(next);
    if (!next) setReason("");
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent showCloseButton={!pending}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <FormAlert message={error} />
        <FormField id={id} label="Motivo" hint="Queda registrado en la auditoría.">
          <Textarea
            {...fieldA11y(id, undefined, "Queda registrado en la auditoría.")}
            rows={3}
            maxLength={REASON_MAX_LENGTH}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            disabled={pending}
          />
        </FormField>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={pending} />}>Cancelar</DialogClose>
          <Button
            variant={tone === "destructive" ? "destructive" : "default"}
            disabled={pending || trimmed === ""}
            onClick={() => onConfirm(trimmed)}
          >
            {pending ? "Procesando…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
