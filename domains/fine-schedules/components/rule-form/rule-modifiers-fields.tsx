"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormState } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { MODIFIER_KIND_LABELS } from "../../content/fine-schedule-labels";
import { FINE_LIMITS } from "../../validations/fine-schedule.schema";
import { DraftCitations } from "./draft-citations";
import { choicesOf, DraftInput, DraftSelect, type DraftControl } from "./draft-fields";

/**
 * Agravantes y atenuantes de la lista cerrada del documento. Los del agente
 * llevan su cita; los que agrega el administrador quedan sin ella.
 */
export function RuleModifiersFields({ control }: { control: DraftControl }) {
  const { fields, append, remove } = useFieldArray({ control, name: "modifiers" });
  const { errors } = useFormState({ control, name: "modifiers" });
  const listError = errors.modifiers?.root?.message ?? errors.modifiers?.message;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium">Agravantes y atenuantes</legend>
      <p className="text-xs text-ink-soft">Solo las circunstancias que el documento enumera expresamente.</p>
      {fields.length > 0 && (
        <ol className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <li key={field.id} className="flex flex-col gap-3 rounded-md border border-line p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_10rem_7rem_auto]">
                <DraftInput
                  control={control}
                  name={`modifiers.${index}.label`}
                  label="Circunstancia"
                  maxLength={FINE_LIMITS.name}
                />
                <DraftSelect
                  control={control}
                  name={`modifiers.${index}.kind`}
                  label="Efecto"
                  choices={choicesOf(MODIFIER_KIND_LABELS)}
                />
                <DraftInput control={control} name={`modifiers.${index}.percent`} label="%" type="number" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="self-start sm:mt-6"
                  aria-label={`Quitar la circunstancia ${index + 1}`}
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
              <DraftCitations control={control} name={`modifiers.${index}.citations`} />
            </li>
          ))}
        </ol>
      )}
      {listError && (
        <p role="alert" className="text-xs text-destructive">
          {listError}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        disabled={fields.length >= FINE_LIMITS.modifiers}
        onClick={() => append({ key: "", label: "", kind: "AGGRAVATING", percent: "", citations: [] })}
      >
        <Plus data-icon="inline-start" aria-hidden="true" />
        Agregar circunstancia
      </Button>
    </fieldset>
  );
}
