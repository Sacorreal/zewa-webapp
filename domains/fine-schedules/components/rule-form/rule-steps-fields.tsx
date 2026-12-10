"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormState, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { MEASURE_EXECUTION_LABELS, ordinal, UNIT_LABELS } from "../../content/fine-schedule-labels";
import { newStepDraft } from "../../content/rule-draft";
import { FINE_LIMITS, UNITS_BY_BASE } from "../../validations/fine-schedule.schema";
import { choicesOf, DraftInput, DraftSelect, type DraftControl } from "./draft-fields";

const STEP_KIND_LABELS = { MONEY: "Multa en dinero", MEASURE: "Medida no pecuniaria" } as const;

/** Escala por ocurrencia: cada escalón es una multa en dinero o (solo PSC) una medida. */
export function RuleStepsFields({ control }: { control: DraftControl }) {
  const { fields, append, remove } = useFieldArray({ control, name: "steps" });
  const [processType, base, steps] = useWatch({ control, name: ["processType", "base", "steps"] });
  const { errors } = useFormState({ control, name: "steps" });
  const listError = errors.steps?.root?.message ?? errors.steps?.message;
  const allowedUnits = base ? UNITS_BY_BASE[base] : [];
  const unitChoices = choicesOf(UNIT_LABELS).filter(({ value }) => !base || allowedUnits.includes(value));
  const kindChoices = choicesOf(STEP_KIND_LABELS, processType === "PSC" ? [] : ["MEASURE"]);
  const nextOccurrence = Math.max(0, ...steps.map(({ fromOccurrence }) => Number(fromOccurrence) || 0)) + 1;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium">Escala por ocurrencia</legend>
      <p className="text-xs text-ink-soft">
        Cada escalón aplica desde la ocurrencia indicada (1 = primera vez); el último aplica también a las siguientes.
      </p>
      <ol className="flex flex-col gap-3">
        {fields.map((field, index) => {
          const step = steps[index];
          return (
            <li key={field.id} className="grid gap-3 rounded-md border border-line p-3 sm:grid-cols-[7rem_1fr_auto]">
              <DraftInput
                control={control}
                name={`steps.${index}.fromOccurrence`}
                label="Desde la"
                type="number"
                hint={step?.fromOccurrence ? `${ordinal(step.fromOccurrence)} ocurrencia` : undefined}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <DraftSelect control={control} name={`steps.${index}.kind`} label="Tipo" choices={kindChoices} />
                {step?.kind === "MEASURE" ? (
                  <>
                    <DraftInput
                      control={control}
                      name={`steps.${index}.measureDescription`}
                      label="Medida"
                      placeholder="Ej.: amonestación escrita"
                      maxLength={FINE_LIMITS.name}
                    />
                    <DraftSelect
                      control={control}
                      name={`steps.${index}.measureExecution`}
                      label="Cumplimiento"
                      choices={choicesOf(MEASURE_EXECUTION_LABELS)}
                    />
                  </>
                ) : (
                  <>
                    <DraftInput control={control} name={`steps.${index}.value`} label="Valor" type="number" />
                    <DraftSelect control={control} name={`steps.${index}.unit`} label="Unidad" choices={unitChoices} />
                  </>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="self-start sm:mt-6"
                aria-label={`Quitar el escalón ${index + 1}`}
                disabled={fields.length === 1}
                onClick={() => remove(index)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>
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
        disabled={fields.length >= FINE_LIMITS.steps}
        onClick={() => append(newStepDraft(nextOccurrence))}
      >
        <Plus data-icon="inline-start" aria-hidden="true" />
        Agregar escalón
      </Button>
    </fieldset>
  );
}
