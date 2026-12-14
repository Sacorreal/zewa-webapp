"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { needsActivation } from "../content/council-labels";
import { useSendPendingCouncilActivations } from "../hooks/use-council.hooks";
import type { CouncilMember } from "../types/council.types";

/** Envía la activación a todos los consejeros en firme que aún no tienen cuenta. */
export function SendPendingActivationsButton({ members }: { members: readonly CouncilMember[] }) {
  const [open, setOpen] = useState(false);
  const send = useSendPendingCouncilActivations();
  const pending = members.filter(needsActivation).length;
  if (pending === 0) return null;

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <KeyRound aria-hidden="true" />
        Enviar activación a pendientes
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Enviar activación a pendientes"
        description={`Enviaremos a ${pending} ${pending === 1 ? "miembro" : "miembros"} del consejo sin cuenta activa un enlace para definir su contraseña. Los enlaces enviados antes dejarán de funcionar.`}
        confirmLabel="Enviar"
        pending={send.isPending}
        onConfirm={() => send.mutate(undefined, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}
