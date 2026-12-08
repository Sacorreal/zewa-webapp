"use client";

import { FilePlus2, Trash2 } from "lucide-react";
import { useId, useRef } from "react";
import { type Control, type FieldErrors, type UseFormRegister, useFieldArray } from "react-hook-form";
import { FileSummary } from "@/components/shared/document-file-field";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { suggestDocumentName } from "@/lib/forms/named-documents";
import {
  CONTEXT_DOCUMENT_ACCEPT_ATTRIBUTE,
  CONTEXT_DOCUMENT_FORMATS_LABEL,
  DOCUMENT_NAME_MAX_LENGTH,
  MAX_DOCUMENTS_PER_UPLOAD,
} from "@/lib/validation/document";
import { CONTEXT_DOCUMENTS_PURPOSE } from "@/domains/tenant-documents/content/tenant-documents.content";
import type { CreateClientInput } from "../../validations/client.schema";

interface ContextDocumentsFieldsProps {
  control: Control<CreateClientInput>;
  register: UseFormRegister<CreateClientInput>;
  errors: FieldErrors<CreateClientInput>;
  disabled?: boolean;
}

const HINT = `Opcional. ${CONTEXT_DOCUMENT_FORMATS_LABEL}, hasta 20 MB por archivo, ${MAX_DOCUMENTS_PER_UPLOAD} archivos y 50 MB en total.`;

/** Documentos de contexto del agente de IA: cada archivo con el nombre que lo identifica. */
export function ContextDocumentsFields({
  control,
  register,
  errors,
  disabled,
}: ContextDocumentsFieldsProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { fields, append, remove } = useFieldArray({ control, name: "documents" });
  const listError = errors.documents?.root?.message ?? errors.documents?.message;
  const isFull = fields.length >= MAX_DOCUMENTS_PER_UPLOAD;

  function addFiles(files: FileList | null) {
    const selected = Array.from(files ?? []).slice(0, MAX_DOCUMENTS_PER_UPLOAD - fields.length);
    append(selected.map((file) => ({ name: suggestDocumentName(file), file })));
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">
        {CONTEXT_DOCUMENTS_PURPOSE} Por ejemplo, el reglamento de propiedad horizontal o el manual
        de convivencia. También puedes agregarlos después desde el detalle del cliente.
      </p>

      {fields.length > 0 && (
        <ol className="flex flex-col gap-3">
          {fields.map((field, index) => {
            const nameId = `${inputId}-name-${index}`;
            const nameError = errors.documents?.[index]?.name?.message;
            const fileError = errors.documents?.[index]?.file?.message;
            return (
              <li
                key={field.id}
                className="flex flex-col gap-3 rounded-lg border border-line p-4"
              >
                <FormField id={nameId} label="Nombre del documento" error={nameError}>
                  <Input
                    {...fieldA11y(nameId, nameError)}
                    maxLength={DOCUMENT_NAME_MAX_LENGTH}
                    placeholder="Ej.: Reglamento de propiedad horizontal"
                    disabled={disabled}
                    {...register(`documents.${index}.name`)}
                  />
                </FormField>
                <FileSummary file={field.file}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => remove(index)}
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />
                    Quitar
                  </Button>
                </FileSummary>
                {fileError && (
                  <p role="alert" className="text-xs text-destructive">
                    {fileError}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-col gap-1.5">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={CONTEXT_DOCUMENT_ACCEPT_ATTRIBUTE}
          multiple
          className="sr-only"
          disabled={disabled || isFull}
          onChange={(event) => addFiles(event.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={disabled || isFull}
          onClick={() => inputRef.current?.click()}
        >
          <FilePlus2 data-icon="inline-start" aria-hidden="true" />
          Agregar documentos
        </Button>
        <p
          role={listError ? "alert" : undefined}
          className={listError ? "text-xs text-destructive" : "text-xs text-ink-soft"}
        >
          {listError ?? HINT}
        </p>
      </div>
    </div>
  );
}
