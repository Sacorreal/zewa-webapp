"use client";

import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { KINSHIP_LABELS } from "@/domains/properties/content/property-labels";
import {
  HOUSEHOLD_KINSHIPS,
  type HouseholdKinship,
  type PropertyRelation,
} from "@/domains/properties/types/property.types";
import { todayInColombia } from "@/lib/format";
import { relationHas } from "../content/relation-details";
import type { OccupantFormValues } from "../validations/occupant.schema";

const KINSHIP_CHOICES = HOUSEHOLD_KINSHIPS.map((value) => ({ value, label: KINSHIP_LABELS[value] }));

type DetailField = "landlinePhone" | "alternatePhone" | "birthDate" | "arrivalOn";

interface CensusPersonFieldsProps {
  control: Control<OccupantFormValues>;
  errors: FieldErrors<OccupantFormValues>;
  idPrefix: string;
  relation: PropertyRelation;
}

/**
 * Datos del formato del censo: teléfonos 1 y 2, nacimiento y, según la
 * relación, fecha de llegada (arrendatarios y residentes) y parentesco
 * (residentes).
 */
export function CensusPersonFields({ control, errors, idPrefix, relation }: CensusPersonFieldsProps) {
  const fields: { name: DetailField; label: string; type: string }[] = [
    { name: "landlinePhone", label: "Teléfono 1", type: "tel" },
    { name: "alternatePhone", label: "Teléfono 2", type: "tel" },
    { name: "birthDate", label: "Fecha de nacimiento", type: "date" },
    ...(relationHas(relation, "arrivalOn")
      ? [{ name: "arrivalOn" as const, label: "Fecha de llegada", type: "date" }]
      : []),
  ];
  const kinshipId = `${idPrefix}-kinship`;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(({ name, label, type }) => {
        const id = `${idPrefix}-${name}`;
        const error = errors[name]?.message;
        return (
          <FormField key={name} id={id} label={label} error={error}>
            <Controller
              control={control}
              name={name}
              render={({ field }) => (
                <Input
                  {...fieldA11y(id, error)}
                  type={type}
                  max={type === "date" ? todayInColombia() : undefined}
                  autoComplete="off"
                  {...field}
                />
              )}
            />
          </FormField>
        );
      })}
      {relationHas(relation, "kinship") && (
        <FormField id={kinshipId} label="Parentesco con el titular" error={errors.kinship?.message}>
          <Controller
            control={control}
            name="kinship"
            render={({ field }) => (
              <ChoiceSelect<HouseholdKinship>
                id={kinshipId}
                choices={KINSHIP_CHOICES}
                value={field.value || null}
                onChange={field.onChange}
                placeholder="Elegir parentesco"
                error={errors.kinship?.message}
              />
            )}
          />
        </FormField>
      )}
    </div>
  );
}
