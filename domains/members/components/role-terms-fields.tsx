"use client";

import { Controller, type Control, type FieldErrors, type FieldValues, type Path } from "react-hook-form";
import { DocumentFileField } from "@/components/shared/document-file-field";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { requiresContract } from "@/domains/tenant-auth/content/roles";
import { PDF_ACCEPT_ATTRIBUTE, PDF_FORMATS_LABEL } from "@/lib/validation/pdf";
import { COUNTERPARTY_LABELS } from "../content/members-labels";
import { COUNTERPARTY_TYPES } from "../types/members.types";
import { MEMBERS_LIMITS } from "../validations/members.schema";

/** Campos de vigencia y contrato (mismos nombres en vincular, asignar y editar). */
export interface RoleTermsValues {
  startsOn: string;
  endsOn: string;
  notes: string;
  counterpartyType: string;
  counterpartyName: string;
  counterpartyTaxId: string;
  contractSubject: string;
  contractReference: string;
  file?: File;
}

interface RoleTermsFieldsProps<T extends FieldValues & RoleTermsValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
  idPrefix: string;
  /** Rol elegido: define si se piden los datos del contrato. */
  role: string | undefined;
  /** En la edición el inicio no cambia si la asignación ya empezó. */
  startsOnReadOnly?: boolean;
  disabled?: boolean;
}

const COUNTERPARTY_ITEMS = COUNTERPARTY_TYPES.map((value) => ({ value, label: COUNTERPARTY_LABELS[value] }));

/** Vigencia (inicio y fin opcional), notas y, para los roles con contrato, sus datos y soporte. */
export function RoleTermsFields<T extends FieldValues & RoleTermsValues>({
  control,
  errors,
  idPrefix,
  role,
  startsOnReadOnly = false,
  disabled = false,
}: RoleTermsFieldsProps<T>) {
  const errorOf = (name: keyof RoleTermsValues) => errors[name]?.message as string | undefined;
  const field = (name: keyof RoleTermsValues) => name as Path<T>;
  const id = (name: string) => `${idPrefix}-${name}`;

  const text = (name: keyof RoleTermsValues, label: string, options: { type?: string; maxLength?: number; hint?: string } = {}) => (
    <FormField id={id(name)} label={label} error={errorOf(name)} hint={options.hint}>
      <Controller
        control={control}
        name={field(name)}
        render={({ field: input }) => (
          <Input
            {...fieldA11y(id(name), errorOf(name), options.hint)}
            type={options.type}
            maxLength={options.maxLength}
            disabled={disabled}
            readOnly={name === "startsOn" && startsOnReadOnly}
            {...input}
          />
        )}
      />
    </FormField>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("startsOn", "Inicio", { type: "date", hint: "Vacío: desde hoy." })}
        {text("endsOn", "Fin", { type: "date", hint: "Vacío: sin fecha de finalización." })}
      </div>
      <FormField id={id("notes")} label="Notas" error={errorOf("notes")} hint="P. ej. el acta de designación.">
        <Controller
          control={control}
          name={field("notes")}
          render={({ field: input }) => (
            <Textarea
              {...fieldA11y(id("notes"), errorOf("notes"), "P. ej. el acta de designación.")}
              rows={2}
              maxLength={MEMBERS_LIMITS.notes}
              disabled={disabled}
              {...input}
            />
          )}
        />
      </FormField>
      {role && requiresContract(role) && (
        <fieldset className="flex flex-col gap-4 rounded-card border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-navy">Contrato</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id={id("counterpartyType")} label="Contratista" error={errorOf("counterpartyType")}>
              <Controller
                control={control}
                name={field("counterpartyType")}
                render={({ field: select }) => (
                  <Select
                    items={COUNTERPARTY_ITEMS}
                    value={select.value || null}
                    onValueChange={(value) => select.onChange(String(value ?? ""))}
                    disabled={disabled}
                  >
                    <SelectTrigger {...fieldA11y(id("counterpartyType"), errorOf("counterpartyType"))} className="w-full">
                      <SelectValue placeholder="Persona o empresa" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTERPARTY_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            {text("counterpartyName", "Nombre o razón social", { maxLength: MEMBERS_LIMITS.counterpartyName })}
            {text("counterpartyTaxId", "NIT o documento", { maxLength: MEMBERS_LIMITS.counterpartyTaxId })}
            {text("contractReference", "Referencia del contrato", { maxLength: MEMBERS_LIMITS.contractReference })}
          </div>
          {text("contractSubject", "Objeto o servicio", { maxLength: MEMBERS_LIMITS.subject })}
          <Controller
            control={control}
            name={field("file")}
            render={({ field: upload, fieldState }) => (
              <DocumentFileField
                label="Contrato firmado (opcional)"
                hint={`${PDF_FORMATS_LABEL}, hasta 20 MB.`}
                placeholder="Elegir el PDF del contrato"
                accept={PDF_ACCEPT_ATTRIBUTE}
                file={upload.value}
                onFileChange={upload.onChange}
                error={fieldState.error?.message}
                disabled={disabled}
              />
            )}
          />
        </fieldset>
      )}
    </div>
  );
}
