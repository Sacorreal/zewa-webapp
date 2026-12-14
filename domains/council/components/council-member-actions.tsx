"use client";

import { KeyRound, MailPlus, UserMinus } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { activationWasSent, awaitsAnswer, COUNCIL_ROLE_LABELS, needsActivation } from "../content/council-labels";
import {
  useRemoveCouncilMember,
  useResendCouncilInvitation,
  useSendCouncilActivation,
} from "../hooks/use-council.hooks";
import type { CouncilMember } from "../types/council.types";
import { ChangeCouncilRoleDialog } from "./change-council-role-dialog";

type PendingAction = "resend" | "activation" | "remove" | null;

/**
 * Cambiar rol, reenviar el enlace (si no ha respondido), enviar la activación
 * de la cuenta (si está en firme sin cuenta) y retirar del consejo.
 */
export function CouncilMemberActions({
  member,
  members,
}: {
  member: CouncilMember;
  members: readonly CouncilMember[];
}) {
  const [confirming, setConfirming] = useState<PendingAction>(null);
  const resend = useResendCouncilInvitation(member);
  const activation = useSendCouncilActivation(member);
  const remove = useRemoveCouncilMember(member);
  const activationVerb = activationWasSent(member) ? "Reenviar" : "Enviar";
  const role = COUNCIL_ROLE_LABELS[member.role].toLowerCase();
  const close = () => setConfirming(null);

  return (
    <div className="flex items-center gap-1">
      <ChangeCouncilRoleDialog member={member} members={members} />
      {awaitsAnswer(member) && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setConfirming("resend")}
          aria-label={`Reenviar el enlace de aceptación a ${member.memberName}`}
        >
          <MailPlus aria-hidden="true" />
        </Button>
      )}
      {needsActivation(member) && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setConfirming("activation")}
          aria-label={`${activationVerb} la activación de la cuenta a ${member.memberName}`}
          title={`${activationVerb} activación`}
        >
          <KeyRound aria-hidden="true" />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setConfirming("remove")}
        aria-label={`Retirar a ${member.memberName} del consejo`}
      >
        <UserMinus aria-hidden="true" />
      </Button>

      <ConfirmationDialog
        open={confirming === "resend"}
        onOpenChange={(open) => !open && close()}
        title="Reenviar enlace de aceptación"
        description={`Enviaremos un enlace nuevo a ${member.memberEmail}; el anterior dejará de funcionar.`}
        confirmLabel="Reenviar"
        pending={resend.isPending}
        onConfirm={() => resend.mutate(undefined, { onSuccess: close })}
      />
      <ConfirmationDialog
        open={confirming === "activation"}
        onOpenChange={(open) => !open && close()}
        title={`${activationVerb} activación de la cuenta`}
        description={`Enviaremos a ${member.memberEmail}, a nombre del conjunto, un enlace para que defina su contraseña e ingrese como consejero.${activationWasSent(member) ? " El enlace anterior dejará de funcionar." : ""}`}
        confirmLabel={activationVerb}
        pending={activation.isPending}
        onConfirm={() => activation.mutate(undefined, { onSuccess: close })}
      />
      <ConfirmationDialog
        open={confirming === "remove"}
        onOpenChange={(open) => !open && close()}
        title="Retirar del consejo"
        description={`${member.memberName} dejará de ser ${role} del consejo y se le notificará por correo. El nombramiento quedará en el historial.`}
        confirmLabel="Retirar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSuccess: close })}
      />
    </div>
  );
}
