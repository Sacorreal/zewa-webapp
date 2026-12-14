"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateMyContact } from "../hooks/use-member-profile.hooks";
import { type MemberContactInput, memberContactSchema } from "../validations/member-profile.schema";

const PHONE_ID = "member-phone";

/** Teléfono de contacto: el único dato que la persona edita de sí misma. */
export function MemberContactForm({ phone }: { phone: string | null }) {
  const update = useUpdateMyContact();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<MemberContactInput>({
    resolver: zodResolver(memberContactSchema),
    values: { phone: phone ?? "" },
  });
  const error = errors.phone?.message;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => update.mutate(values))}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div className="sm:max-w-xs sm:flex-1">
        <FormField id={PHONE_ID} label="Teléfono" error={error}>
          <Input
            {...fieldA11y(PHONE_ID, error)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...register("phone")}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={!isDirty || update.isPending}>
        {update.isPending ? "Guardando…" : "Guardar teléfono"}
      </Button>
    </form>
  );
}
