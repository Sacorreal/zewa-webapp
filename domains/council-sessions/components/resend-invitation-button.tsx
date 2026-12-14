"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { useResendSessionInvitation } from "../hooks/use-council-sessions.hooks";
import type { Invitee } from "../types/council-sessions.types";

export function ResendInvitationButton({ sessionId, invitee }: { sessionId: string; invitee: Invitee }) {
  const [open, setOpen] = useState(false);
  const resend = useResendSessionInvitation(sessionId);

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Send data-icon="inline-start" aria-hidden="true" />
        Reenviar
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Reenviar la convocatoria"
        description={`Se enviará un nuevo correo a ${invitee.memberName} (${invitee.memberEmail}). El enlace anterior dejará de funcionar.`}
        confirmLabel="Reenviar"
        pending={resend.isPending}
        onConfirm={() => resend.mutate(invitee.id, { onSettled: () => setOpen(false) })}
      />
    </>
  );
}
