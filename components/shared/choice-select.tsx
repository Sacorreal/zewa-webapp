"use client";

import { fieldA11y } from "@/components/shared/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Choice<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface ChoiceSelectProps<T extends string> {
  id: string;
  choices: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
}

/** Select de un catálogo fijo (etiqueta visible, valor técnico). */
export function ChoiceSelect<T extends string>({
  id,
  choices,
  value,
  onChange,
  placeholder,
  error,
  hint,
  disabled,
}: ChoiceSelectProps<T>) {
  return (
    <Select
      items={choices.map(({ value: itemValue, label }) => ({ value: itemValue, label }))}
      value={value}
      disabled={disabled}
      onValueChange={(next) => next && onChange(next as T)}
    >
      <SelectTrigger {...fieldA11y(id, error, hint)} className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {choices.map((choice) => (
          <SelectItem key={choice.value} value={choice.value} disabled={choice.disabled}>
            {choice.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
