"use client";

import { Controller, type Control, type FieldErrors, type FieldValues, type Path } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCUMENT_TYPE_LABELS } from "@/domains/properties/content/property-labels";
import { DOCUMENT_TYPES } from "@/domains/properties/types/property.types";
import { MEMBER_PROFILE_LIMITS } from "../validations/occupant.schema";

/** Campos de una persona (mismos nombres en el censo, «Roles» y apoderados). */
export interface PersonProfileValues {
  email: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  phone: string;
}

const NO_DOCUMENT = "NONE";
const DOCUMENT_ITEMS = [
  { value: NO_DOCUMENT, label: "Sin documento" },
  ...DOCUMENT_TYPES.map((type) => ({ value: type, label: `${type} · ${DOCUMENT_TYPE_LABELS[type]}` })),
];

interface PersonProfileFieldsProps<T extends FieldValues & PersonProfileValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
  idPrefix: string;
  /** En edición el correo identifica a la persona y no cambia. */
  emailReadOnly?: boolean;
  /** El censo lo llama «Celular» (como el formato del conjunto). */
  phoneLabel?: string;
}

type TextField = Exclude<keyof PersonProfileValues, "documentType">;

const TEXT_FIELDS: readonly { name: TextField; label: string; type?: string; maxLength?: number }[] = [
  { name: "firstName", label: "Nombres", maxLength: MEMBER_PROFILE_LIMITS.firstName },
  { name: "lastName", label: "Apellidos", maxLength: MEMBER_PROFILE_LIMITS.lastName },
];
const CONTACT_FIELDS: readonly { name: TextField; label: string; type?: string; maxLength?: number }[] = [
  { name: "documentNumber", label: "Número de documento", maxLength: MEMBER_PROFILE_LIMITS.documentNumber },
  { name: "email", label: "Correo electrónico", type: "email" },
  { name: "phone", label: "Teléfono", type: "tel" },
];

/** Nombres, documento, correo y teléfono de una persona, en dos columnas. */
export function PersonProfileFields<T extends FieldValues & PersonProfileValues>({
  control,
  errors,
  idPrefix,
  emailReadOnly = false,
  phoneLabel = "Teléfono",
}: PersonProfileFieldsProps<T>) {
  const errorOf = (name: keyof PersonProfileValues) => errors[name]?.message as string | undefined;

  const textField = ({ name, label, type, maxLength }: (typeof TEXT_FIELDS)[number]) => {
    const id = `${idPrefix}-${name}`;
    const readOnly = name === "email" && emailReadOnly;
    return (
      <FormField key={name} id={id} label={label} error={errorOf(name)}>
        <Controller
          control={control}
          name={name as Path<T>}
          render={({ field }) => (
            <Input
              {...fieldA11y(id, errorOf(name))}
              type={type}
              maxLength={maxLength}
              autoComplete="off"
              readOnly={readOnly}
              className={readOnly ? "bg-subtle text-ink-soft" : undefined}
              {...field}
            />
          )}
        />
      </FormField>
    );
  };

  const documentTypeId = `${idPrefix}-documentType`;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {TEXT_FIELDS.map(textField)}
      <FormField id={documentTypeId} label="Tipo de documento" error={errorOf("documentType")}>
        <Controller
          control={control}
          name={"documentType" as Path<T>}
          render={({ field }) => (
            <Select
              items={DOCUMENT_ITEMS}
              value={field.value || NO_DOCUMENT}
              onValueChange={(value) => field.onChange(value === NO_DOCUMENT ? "" : String(value))}
            >
              <SelectTrigger {...fieldA11y(documentTypeId, errorOf("documentType"))} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>
      {CONTACT_FIELDS.map((field) => textField(field.name === "phone" ? { ...field, label: phoneLabel } : field))}
    </div>
  );
}
