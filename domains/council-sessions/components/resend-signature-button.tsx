"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { useResendSignatureRequest } from "../hooks/use-council-sessions.hooks";
import type { Signer } from "../types/council-sessions.types";

export function ResendSignatureButton({ sessionId, signer }: { sessionId: string; signer: Signer }) {
  const [open, setOpen] = useState(false);
  const resend = useResendSignatureRequest(sessionId);

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Send data-icon="inline-start" aria-hidden="true" />
        Reenviar
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Reenviar la solicitud de firma"
        description={`Se enviará un nuevo correo con el acta a ${signer.memberName} (${signer.memberEmail}). El enlace anterior dejará de funcionar.`}
        confirmLabel="Reenviar"
        pending={resend.isPending}
        onConfirm={() => resend.mutate(signer.id, { onSettled: () => setOpen(false) })}
      />
    </>
  );
}
