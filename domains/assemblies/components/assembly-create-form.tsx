"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormActions, FormSection } from "@/components/shared/form-layout";
import { Button } from "@/components/ui/button";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { todayInColombia } from "@/lib/format";
import { useCreateAssembly } from "../hooks/use-assembly-mutations.hooks";
import { type AssemblyInput, assemblySchema } from "../validations/assembly.schema";
import { AssemblyFields } from "./assembly-fields";

/** Registra la asamblea en borrador; los documentos se cargan después en su expediente. */
export function AssemblyCreateForm() {
  const create = useCreateAssembly();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssemblyInput>({
    resolver: zodResolver(assemblySchema),
    defaultValues: { type: "ORDINARY", heldOn: todayInColombia() },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => create.mutate(values))}
      className="flex max-w-3xl flex-col gap-6"
    >
      <FormSection title="Datos de la asamblea">
        <FormAlert message={create.error?.message} />
        <AssemblyFields
          idPrefix="new-assembly"
          control={control}
          register={register}
          errors={errors}
          disabled={create.isPending}
        />
        <p className="text-sm text-ink-soft">
          El código del expediente se asigna automáticamente. La fecha y el tipo se pueden corregir
          mientras la asamblea esté en borrador; al cargar el primer documento quedan fijos.
        </p>
      </FormSection>
      <FormActions cancelHref={TENANT_ROUTES.assemblies}>
        <Button type="submit" disabled={create.isPending || create.isSuccess}>
          {create.isPending ? "Registrando…" : "Registrar asamblea"}
        </Button>
      </FormActions>
    </form>
  );
}
