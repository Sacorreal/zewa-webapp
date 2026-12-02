"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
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
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { useUpdateRoleAssignment } from "../hooks/use-members.hooks";
import type { RoleAssignment } from "../types/members.types";
import {
  type UpdateAssignmentFormValues,
  type UpdateAssignmentInput,
  updateAssignmentSchema,
} from "../validations/members.schema";
import { RoleTermsFields } from "./role-terms-fields";

function toFormValues({ startsOn, endsOn, notes, contract }: RoleAssignment): UpdateAssignmentFormValues {
  return {
    startsOn,
    endsOn: endsOn ?? "",
    notes: notes ?? "",
    counterpartyType: contract?.counterpartyType ?? "",
    counterpartyName: contract?.counterpartyName ?? "",
    counterpartyTaxId: contract?.counterpartyTaxId ?? "",
    contractSubject: contract?.subject ?? "",
    contractReference: contract?.contractReference ?? "",
    file: undefined,
  };
}

/** Cambia la vigencia, las notas o el contrato; para terminar el rol se revoca. */
export function EditAssignmentDialog({ assignment }: { assignment: RoleAssignment }) {
  const formId = `edit-assignment-${assignment.id}`;
  const [open, setOpen] = useState(false);
  const update = useUpdateRoleAssignment(assignment);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateAssignmentFormValues, unknown, UpdateAssignmentInput>({
    resolver: zodResolver(updateAssignmentSchema),
    defaultValues: toFormValues(assignment),
  });
  const label = roleLabel(assignment.role).toLowerCase();

  function changeOpen(next: boolean) {
    if (update.isPending) return;
    setOpen(next);
    if (!next) {
      reset(toFormValues(assignment));
      update.reset();
    }
  }

  return (
    <>
      <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label={`Editar el rol ${label}`}>
        <Pencil aria-hidden="true" />
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!update.isPending} className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Editar el rol {label}</DialogTitle>
            <DialogDescription>El cambio queda en el historial y en la auditoría.</DialogDescription>
          </DialogHeader>
          <form
            id={formId}
            noValidate
            className="flex flex-col gap-5"
            onSubmit={handleSubmit((values) => update.mutate(values, { onSuccess: () => setOpen(false) }))}
          >
            <FormAlert message={update.error?.message} />
            <RoleTermsFields
              control={control}
              errors={errors}
              idPrefix={formId}
              role={assignment.role}
              startsOnReadOnly={assignment.status === "ACTIVE"}
              disabled={update.isPending}
            />
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={update.isPending} />}>Cancelar</DialogClose>
            <Button type="submit" form={formId} disabled={update.isPending || !isDirty}>
              {update.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
