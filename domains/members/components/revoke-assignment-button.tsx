"use client";

import { UserMinus } from "lucide-react";
import { useState } from "react";
import { ReasonDialog } from "@/components/shared/reason-dialog";
import { Button } from "@/components/ui/button";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { useRevokeRoleAssignment } from "../hooks/use-members.hooks";
import type { RoleAssignment } from "../types/members.types";

/** Revocar es lógico: la asignación queda en el historial con su motivo. */
export function RevokeAssignmentButton({ assignment }: { assignment: RoleAssignment }) {
  const [open, setOpen] = useState(false);
  const revoke = useRevokeRoleAssignment(assignment);
  const label = roleLabel(assignment.role).toLowerCase();

  return (
    <>
      <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label={`Revocar el rol ${label}`}>
        <UserMinus aria-hidden="true" />
      </Button>
      <ReasonDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) revoke.reset();
        }}
        title={`Revocar el rol ${label}`}
        description="La persona pierde de inmediato las capacidades de este rol en el conjunto. Sus demás roles no cambian."
        confirmLabel="Revocar rol"
        tone="destructive"
        pending={revoke.isPending}
        error={revoke.error?.message}
        onConfirm={(reason) => revoke.mutate({ reason }, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}
