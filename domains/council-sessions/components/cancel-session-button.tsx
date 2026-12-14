"use client";

import { CalendarX } from "lucide-react";
import { useState } from "react";
import { ReasonDialog } from "@/components/shared/reason-dialog";
import { Button } from "@/components/ui/button";
import { useCancelCouncilSession } from "../hooks/use-council-sessions.hooks";

/** Cancela la sesión convocada: avisa a los convocados y retira el evento de su calendario. */
export function CancelSessionButton({ sessionId }: { sessionId: string }) {
  const [open, setOpen] = useState(false);
  const cancel = useCancelCouncilSession(sessionId);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <CalendarX data-icon="inline-start" aria-hidden="true" />
        Cancelar sesión
      </Button>
      <ReasonDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancelar la sesión"
        description="Se avisará a todos los convocados con el motivo y se retirará la sesión de su calendario. La cancelación no se puede deshacer."
        confirmLabel="Cancelar sesión"
        tone="destructive"
        pending={cancel.isPending}
        error={cancel.error?.message}
        onConfirm={(reason) => cancel.mutate({ reason }, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}
