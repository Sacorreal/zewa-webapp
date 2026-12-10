"use client";

import { type Control, Controller, type FieldPath } from "react-hook-form";
import { type Choice, ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FineRule } from "../../types/fine-schedule.types";
import type { FineRuleDraft } from "../../validations/fine-schedule.schema";

/** Campos del formulario de una regla, conectados a react-hook-form con su error. */

/** Control del formulario: edita el borrador y valida contra la regla del API. */
export type DraftControl = Control<FineRuleDraft, unknown, FineRule>;
type DraftPath = FieldPath<FineRuleDraft>;

interface DraftFieldProps {
  control: DraftControl;
  name: DraftPath;
  label: string;
  hint?: string;
}

export function DraftInput({
  control,
  name,
  label,
  hint,
  type = "text",
  placeholder,
  maxLength,
}: DraftFieldProps & { type?: "text" | "number"; placeholder?: string; maxLength?: number }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField id={name} label={label} hint={hint} error={fieldState.error?.message}>
          <Input
            {...fieldA11y(name, fieldState.error?.message, hint)}
            type={type}
            inputMode={type === "number" ? "decimal" : undefined}
            placeholder={placeholder}
            maxLength={maxLength}
            value={String(field.value ?? "")}
            onChange={(event) => field.onChange(event.target.value)}
            onBlur={field.onBlur}
          />
        </FormField>
      )}
    />
  );
}

export function DraftTextarea({ control, name, label, hint, maxLength }: DraftFieldProps & { maxLength?: number }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField id={name} label={label} hint={hint} error={fieldState.error?.message}>
          <Textarea
            {...fieldA11y(name, fieldState.error?.message, hint)}
            rows={3}
            maxLength={maxLength}
            value={String(field.value ?? "")}
            onChange={(event) => field.onChange(event.target.value)}
            onBlur={field.onBlur}
          />
        </FormField>
      )}
    />
  );
}

/** Select de un catálogo; el valor vacío (`""`) es «sin elegir». */
export function DraftSelect<T extends string>({
  control,
  name,
  label,
  hint,
  choices,
  placeholder = "Elige una opción",
}: DraftFieldProps & { choices: readonly Choice<T>[]; placeholder?: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField id={name} label={label} hint={hint} error={fieldState.error?.message}>
          <ChoiceSelect
            id={name}
            choices={choices}
            value={(field.value as T | "") || null}
            onChange={field.onChange}
            placeholder={placeholder}
            error={fieldState.error?.message}
            hint={hint}
          />
        </FormField>
      )}
    />
  );
}

export function DraftCheckbox({ control, name, label, hint }: DraftFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-petrol"
              checked={Boolean(field.value)}
              onChange={(event) => field.onChange(event.target.checked)}
              onBlur={field.onBlur}
            />
            <span>
              {label}
              {hint && <span className="block text-xs text-ink-soft">{hint}</span>}
            </span>
          </label>
          {fieldState.error && (
            <p role="alert" className="text-xs text-destructive">
              {fieldState.error.message}
            </p>
          )}
        </div>
      )}
    />
  );
}

/** Opciones de un catálogo de etiquetas. */
export const choicesOf = <T extends string>(labels: Record<T, string>, disabled: readonly T[] = []): Choice<T>[] =>
  (Object.entries(labels) as [T, string][]).map(([value, label]) => ({
    value,
    label,
    disabled: disabled.includes(value),
  }));
