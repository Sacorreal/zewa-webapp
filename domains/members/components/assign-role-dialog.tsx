"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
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
import { useAssignRole } from "../hooks/use-members.hooks";
import { memberName } from "../content/members-labels";
import type { MemberDetail } from "../types/members.types";
import {
  type AssignRoleFormValues,
  type AssignRoleInput,
  assignRoleSchema,
} from "../validations/members.schema";
import { ManualRoleSelect } from "./manual-role-select";
import { EMPTY_TERMS } from "./member-form-defaults";
import { RoleTermsFields } from "./role-terms-fields";

const DEFAULTS = { ...EMPTY_TERMS, role: undefined } as unknown as AssignRoleFormValues;

/** Agrega un rol manual a una persona ya vinculada; los roles se acumulan. */
export function AssignRoleDialog({ member }: { member: MemberDetail }) {
  const formId = `assign-role-${member.id}`;
  const [open, setOpen] = useState(false);
  const assign = useAssignRole(member);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssignRoleFormValues, unknown, AssignRoleInput>({
    resolver: zodResolver(assignRoleSchema),
    defaultValues: DEFAULTS,
  });
  const role = useWatch({ control, name: "role" });
  const taken = member.assignments
    .filter(({ status }) => status === "ACTIVE" || status === "SCHEDULED")
    .map(({ role: current }) => current);

  function changeOpen(next: boolean) {
    if (assign.isPending) return;
    setOpen(next);
    if (!next) {
      reset(DEFAULTS);
      assign.reset();
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus data-icon="inline-start" aria-hidden="true" />
        Asignar rol
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!assign.isPending} className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Asignar rol a {memberName(member)}</DialogTitle>
            <DialogDescription>
              Las capacidades del rol aplican desde la fecha de inicio y solo en este conjunto.
            </DialogDescription>
          </DialogHeader>
          <form
            id={formId}
            noValidate
            className="flex flex-col gap-5"
            onSubmit={handleSubmit((values) =>
              assign.mutate(values, {
                onSuccess: () => {
                  setOpen(false);
                  reset(DEFAULTS);
                },
              }),
            )}
          >
            <FormAlert message={assign.error?.message} />
            <FormField id={`${formId}-role`} label="Rol" error={errors.role?.message}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <ManualRoleSelect
                    id={`${formId}-role`}
                    value={field.value}
                    onChange={field.onChange}
                    taken={taken}
                    error={errors.role?.message}
                    disabled={assign.isPending}
                  />
                )}
              />
            </FormField>
            <RoleTermsFields control={control} errors={errors} idPrefix={formId} role={role} disabled={assign.isPending} />
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={assign.isPending} />}>Cancelar</DialogClose>
            <Button type="submit" form={formId} disabled={assign.isPending}>
              {assign.isPending ? "Asignando…" : "Asignar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
