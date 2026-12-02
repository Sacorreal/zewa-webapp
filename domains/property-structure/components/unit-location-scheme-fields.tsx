"use client";

import { useState } from "react";
import { type Control, Controller, type FieldErrors, type FieldPath, type FieldValues, useWatch } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UNIT_LOCATION_LABEL_LENGTH, type UnitLocationSchemeInput } from "@/lib/validation/unit-location";
import { SECTION_LABEL_PRESETS, UNIT_LABEL_PRESETS } from "../content/unit-location-catalog";

/** Formularios que guardan el esquema en el campo `location`. */
interface WithLocation extends FieldValues {
  location: UnitLocationSchemeInput;
}

interface UnitLocationSchemeFieldsProps<T extends WithLocation> {
  control: Control<T>;
  errors?: FieldErrors<UnitLocationSchemeInput>;
  disabled?: boolean;
  /** Motivo por el que no se puede cambiar la cantidad de niveles (el conjunto ya tiene unidades). */
  levelsLockedReason?: string;
}

const LEVEL_ITEMS = [
  { value: "grouped", label: "Agrupación y unidad (p. ej. Torre y Apartamento)" },
  { value: "single", label: "Solo unidad (p. ej. Casa)" },
];
const OTHER = "__other__";
const LEVELS_HINT = "Define cómo se identifican las unidades privadas en todo el conjunto.";

/**
 * Esquema de ubicación de las unidades del conjunto: si se agrupan y cómo se
 * llama cada nivel (del catálogo o un nombre propio). Común a crear y editar.
 */
export function UnitLocationSchemeFields<T extends WithLocation>({
  control,
  errors,
  disabled,
  levelsLockedReason,
}: UnitLocationSchemeFieldsProps<T>) {
  const grouped = useWatch({ control, name: "location.grouped" as FieldPath<T> }) as boolean;
  const levelsHint = levelsLockedReason ?? LEVELS_HINT;

  return (
    <>
      <Controller
        control={control}
        name={"location.grouped" as FieldPath<T>}
        render={({ field }) => (
          <FormField id="location-levels" label="Niveles de ubicación" hint={levelsHint}>
            <Select
              items={LEVEL_ITEMS}
              value={field.value ? "grouped" : "single"}
              disabled={disabled || Boolean(levelsLockedReason)}
              onValueChange={(next) => field.onChange(next === "grouped")}
            >
              <SelectTrigger {...fieldA11y("location-levels", undefined, levelsHint)} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVEL_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        )}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {grouped && (
          <Controller
            control={control}
            name={"location.sectionLabel" as FieldPath<T>}
            render={({ field }) => (
              <LabelPresetField
                id="location-section"
                label="Nombre de la agrupación"
                presets={SECTION_LABEL_PRESETS}
                value={field.value as string}
                onChange={field.onChange}
                error={errors?.sectionLabel?.message}
                disabled={disabled}
              />
            )}
          />
        )}
        <Controller
          control={control}
          name={"location.unitLabel" as FieldPath<T>}
          render={({ field }) => (
            <LabelPresetField
              id="location-unit"
              label="Nombre de la unidad"
              presets={UNIT_LABEL_PRESETS}
              value={field.value as string}
              onChange={field.onChange}
              error={errors?.unitLabel?.message}
              disabled={disabled}
            />
          )}
        />
      </div>
    </>
  );
}

interface LabelPresetFieldProps {
  id: string;
  label: string;
  presets: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

/** Nombre elegido del catálogo o, con «Otro…», escrito a mano. */
function LabelPresetField({ id, label, presets, value, onChange, error, disabled }: LabelPresetFieldProps) {
  const [custom, setCustom] = useState(() => value !== "" && !presets.includes(value));
  const items = [...presets.map((preset) => ({ value: preset, label: preset })), { value: OTHER, label: "Otro…" }];
  const inputId = `${id}-custom`;

  return (
    <div className="flex flex-col gap-2">
      <FormField id={id} label={label} error={custom ? undefined : error}>
        <Select
          items={items}
          value={custom ? OTHER : value || null}
          disabled={disabled}
          onValueChange={(next) => {
            if (!next) return;
            const isOther = next === OTHER;
            setCustom(isOther);
            onChange(isOther ? "" : (next as string));
          }}
        >
          <SelectTrigger {...fieldA11y(id, custom ? undefined : error)} className="w-full">
            <SelectValue placeholder="Elegir nombre" />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      {custom && (
        <FormField id={inputId} label={`${label} (personalizado)`} error={error}>
          <Input
            {...fieldA11y(inputId, error)}
            value={value}
            maxLength={UNIT_LOCATION_LABEL_LENGTH.max}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        </FormField>
      )}
    </div>
  );
}
