"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateCatalogRole } from "../hooks/use-authorization-catalog.hooks";
import type { CatalogRoleDetail } from "../types/authorization-catalog.types";
import { type RoleFormInput, roleFormSchema } from "../validations/authorization-catalog.schema";

const ADMINISTRATOR = "ADMINISTRADOR";
const ACTIVE_HINT =
  "Un rol desactivado deja de otorgar sus capacidades en todos los conjuntos y no se puede asignar.";
const ADMINISTRATOR_HINT = "El rol de administrador no se desactiva: dejaría a los conjuntos sin quien los gestione.";

const toFormValues = ({ name, description, isActive }: CatalogRoleDetail): RoleFormInput => ({
  name,
  description,
  isActive,
});

/** Nombre visible, descripción y estado del rol; el código no cambia. */
export function CatalogRoleForm({ role }: { role: CatalogRoleDetail }) {
  const update = useUpdateCatalogRole(role.code);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<RoleFormInput>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: toFormValues(role),
  });
  const locked = role.code === ADMINISTRATOR;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => update.mutate(values, { onSuccess: (saved) => reset(toFormValues(saved)) }))}
      className="flex flex-col gap-5"
    >
      <FormAlert message={update.error?.message} />
      <FormField id="role-name" label="Nombre visible" error={errors.name?.message}>
        <Input {...fieldA11y("role-name", errors.name?.message)} {...register("name")} />
      </FormField>
      <FormField id="role-description" label="Descripción" error={errors.description?.message}>
        <Textarea
          {...fieldA11y("role-description", errors.description?.message)}
          rows={3}
          {...register("description")}
        />
      </FormField>
      <div className="flex flex-col gap-1.5">
        <label className="flex items-center gap-2 text-sm font-medium text-navy">
          <input
            type="checkbox"
            className="size-4 accent-petrol"
            disabled={locked}
            aria-describedby="role-active-hint"
            {...register("isActive")}
          />
          Rol activo
        </label>
        <p id="role-active-hint" className="text-xs text-ink-soft">
          {locked ? ADMINISTRATOR_HINT : ACTIVE_HINT}
        </p>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={update.isPending || !isDirty}>
          {update.isPending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
