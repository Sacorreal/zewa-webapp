"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COUNCIL_AUTHORITY_ANCHOR } from "../content/sanction-settings-labels";
import { useUpdateCouncilAuthority } from "../hooks/use-sanction-settings.hooks";
import type { CouncilAuthorityView } from "../types/sanction-settings.types";
import {
  type CouncilAuthorityInput,
  type CouncilAuthorityOutput,
  councilAuthoritySchema,
} from "../validations/sanction-settings.schema";

const FIELDS = [
  { name: "document", label: "Documento", hint: "Por ejemplo, Reglamento de Propiedad Horizontal." },
  { name: "article", label: "Artículo", hint: undefined },
  { name: "numeral", label: "Numeral (opcional)", hint: undefined },
] as const;

/**
 * Fundamento de la competencia del Consejo para sancionar (Ley 675, art. 60).
 * Cada proceso de convivencia copia el vigente al abrirse.
 */
export function CouncilAuthorityForm({ view, canManage }: { view: CouncilAuthorityView; canManage: boolean }) {
  const update = useUpdateCouncilAuthority();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CouncilAuthorityInput, unknown, CouncilAuthorityOutput>({
    resolver: zodResolver(councilAuthoritySchema),
    values: {
      document: view.basis?.document ?? "",
      article: view.basis?.article ?? "",
      numeral: view.basis?.numeral ?? "",
    },
  });

  return (
    <form
      id={COUNCIL_AUTHORITY_ANCHOR}
      noValidate
      onSubmit={handleSubmit((values) => update.mutate(values))}
      className="flex scroll-mt-24 flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <header>
        <h2 className="type-h4 text-navy">Facultad sancionatoria del Consejo</h2>
        <p className="text-sm text-ink-soft">
          {view.text
            ? `Vigente: ${view.text}.`
            : "Sin registrar: sin ella no se pueden abrir procesos de convivencia (PSC)."}
        </p>
        <p className="mt-1 text-xs text-ink-soft">
          Norma del reglamento que delega en el Consejo de Administración la imposición de sanciones. Se cita en los
          documentos del proceso y cada expediente conserva la que estaba vigente al abrirse.
        </p>
      </header>
      {FIELDS.map(({ name, label, hint }) => {
        const id = `council-authority-${name}`;
        const error = errors[name]?.message;
        return (
          <FormField key={name} id={id} label={label} hint={hint} error={error}>
            <Input {...fieldA11y(id, error)} disabled={!canManage} {...register(name)} />
          </FormField>
        );
      })}
      {canManage && (
        <Button type="submit" className="w-fit" disabled={update.isPending || !isDirty}>
          {update.isPending ? "Guardando…" : "Guardar facultad"}
        </Button>
      )}
    </form>
  );
}
