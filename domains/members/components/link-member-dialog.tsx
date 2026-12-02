"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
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
import { PersonProfileFields } from "@/domains/census/components/person-profile-fields";
import { memberRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { useLinkMember } from "../hooks/use-members.hooks";
import {
  type LinkMemberFormValues,
  type LinkMemberInput,
  linkMemberSchema,
} from "../validations/members.schema";
import { ManualRoleSelect } from "./manual-role-select";
import { EMPTY_PERSON, EMPTY_TERMS } from "./member-form-defaults";
import { RoleTermsFields } from "./role-terms-fields";

const FORM_ID = "link-member";
const DEFAULTS = { ...EMPTY_PERSON, ...EMPTY_TERMS, role: undefined } as unknown as LinkMemberFormValues;

/**
 * Vincula al conjunto a una persona que no está en el censo (contador,
 * revisor fiscal, proveedor…) con su primer rol. Si ya tiene cuenta en ZEWA
 * por otro conjunto, se reutiliza: los permisos no se comparten.
 */
export function LinkMemberDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const link = useLinkMember();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LinkMemberFormValues, unknown, LinkMemberInput>({
    resolver: zodResolver(linkMemberSchema),
    defaultValues: DEFAULTS,
  });
  const role = useWatch({ control, name: "role" });

  function changeOpen(next: boolean) {
    if (link.isPending) return;
    setOpen(next);
    if (!next) {
      reset(DEFAULTS);
      link.reset();
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus data-icon="inline-start" aria-hidden="true" />
        Vincular persona
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!link.isPending} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Vincular persona</DialogTitle>
            <DialogDescription>
              Propietarios y residentes se registran en el censo; los miembros del consejo, en el consejo; los
              apoderados, con su autorización.
            </DialogDescription>
          </DialogHeader>
          <form
            id={FORM_ID}
            noValidate
            className="flex flex-col gap-5"
            onSubmit={handleSubmit((values) =>
              link.mutate(values, {
                onSuccess: (member) => {
                  setOpen(false);
                  reset(DEFAULTS);
                  router.push(memberRoute(member.id));
                },
              }),
            )}
          >
            <FormAlert message={link.error?.message} />
            <PersonProfileFields control={control} errors={errors} idPrefix={FORM_ID} />
            <FormField id={`${FORM_ID}-role`} label="Rol" error={errors.role?.message}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <ManualRoleSelect
                    id={`${FORM_ID}-role`}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.role?.message}
                    disabled={link.isPending}
                  />
                )}
              />
            </FormField>
            <RoleTermsFields control={control} errors={errors} idPrefix={FORM_ID} role={role} disabled={link.isPending} />
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={link.isPending} />}>Cancelar</DialogClose>
            <Button type="submit" form={FORM_ID} disabled={link.isPending}>
              {link.isPending ? "Vinculando…" : "Vincular"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
