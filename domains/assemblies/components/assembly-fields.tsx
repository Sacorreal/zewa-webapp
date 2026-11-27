"use client";

import { type Control, Controller, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ASSEMBLY_TYPE_LABELS } from "../content/assembly-labels";
import { ASSEMBLY_TYPES } from "../types/assembly.types";
import type { AssemblyInput } from "../validations/assembly.schema";

const TYPE_ITEMS = ASSEMBLY_TYPES.map((value) => ({ value, label: ASSEMBLY_TYPE_LABELS[value] }));

interface AssemblyFieldsProps {
  idPrefix: string;
  control: Control<AssemblyInput>;
  register: UseFormRegister<AssemblyInput>;
  errors: FieldErrors<AssemblyInput>;
  disabled?: boolean;
}

/** Tipo y fecha de la asamblea: los usan el alta y la edición en borrador. */
export function AssemblyFields({ idPrefix, control, register, errors, disabled }: AssemblyFieldsProps) {
  const typeId = `${idPrefix}-type`;
  const dateId = `${idPrefix}-heldOn`;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id={typeId} label="Tipo de asamblea" error={errors.type?.message}>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <Select
              items={TYPE_ITEMS}
              value={field.value}
              disabled={disabled}
              onValueChange={(value) => field.onChange(value)}
            >
              <SelectTrigger {...fieldA11y(typeId, errors.type?.message)} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>
      <FormField id={dateId} label="Fecha de celebración" error={errors.heldOn?.message}>
        <Input
          {...fieldA11y(dateId, errors.heldOn?.message)}
          type="date"
          disabled={disabled}
          {...register("heldOn")}
        />
      </FormField>
    </div>
  );
}
