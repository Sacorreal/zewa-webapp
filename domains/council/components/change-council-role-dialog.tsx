"use client";

import { UserCog } from "lucide-react";
import { useState } from "react";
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
import { takenSingleSeats } from "../content/council-labels";
import { useChangeCouncilRole } from "../hooks/use-council.hooks";
import type { CouncilMember, CouncilRole } from "../types/council.types";
import { CouncilRoleSelect } from "./council-role-select";

interface ChangeCouncilRoleDialogProps {
  member: CouncilMember;
  members: readonly CouncilMember[];
}

/** El cambio de rol pide una nueva aceptación: el nombramiento vuelve a pendiente. */
export function ChangeCouncilRoleDialog({ member, members }: ChangeCouncilRoleDialogProps) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<CouncilRole>(member.role);
  const change = useChangeCouncilRole(member);
  const taken = takenSingleSeats(members, member.id);

  function changeOpen(next: boolean) {
    if (change.isPending) return;
    setOpen(next);
    if (!next) {
      setRole(member.role);
      change.reset();
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label={`Cambiar el rol de ${member.memberName}`}
      >
        <UserCog aria-hidden="true" />
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!change.isPending}>
          <DialogHeader>
            <DialogTitle>Cambiar rol de {member.memberName}</DialogTitle>
            <DialogDescription>
              El nombramiento volverá a quedar pendiente y la persona recibirá un correo para aceptar su
              nuevo rol.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <FormAlert message={change.error?.message} />
            <CouncilRoleSelect
              id={`council-role-${member.id}`}
              value={role}
              onChange={setRole}
              taken={taken}
              disabled={change.isPending}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={change.isPending} />}>
              Cancelar
            </DialogClose>
            <Button
              disabled={change.isPending || role === member.role}
              onClick={() => change.mutate({ role }, { onSuccess: () => setOpen(false) })}
            >
              {change.isPending ? "Guardando…" : "Cambiar rol"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
