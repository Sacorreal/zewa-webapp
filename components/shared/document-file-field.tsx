"use client";

import { FileText, Trash2, Upload } from "lucide-react";
import { type ReactNode, useId, useRef } from "react";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/format";

interface DocumentFileFieldProps {
  label: string;
  hint: string;
  /** Texto de la zona de carga cuando no hay archivo elegido. */
  placeholder: string;
  /** Sin valor se acepta cualquier formato. */
  accept?: string;
  file: File | undefined;
  onFileChange: (file: File | undefined) => void;
  error?: string;
  disabled?: boolean;
}

/** Selector de un documento con el nombre y tamaño del archivo elegido. */
export function DocumentFileField({
  label,
  hint,
  placeholder,
  accept,
  file,
  onFileChange,
  error,
  disabled,
}: DocumentFileFieldProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    onFileChange(undefined);
  }

  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-message`}
        onChange={(event) => onFileChange(event.target.files?.[0] ?? undefined)}
      />
      {file ? (
        <FileSummary file={file}>
          <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={clear}>
            <Trash2 data-icon="inline-start" aria-hidden="true" />
            Quitar
          </Button>
        </FileSummary>
      ) : (
        <label
          htmlFor={id}
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line-strong bg-subtle px-4 py-3 text-sm text-ink-soft hover:border-petrol"
        >
          <Upload className="size-5 shrink-0 text-petrol" aria-hidden="true" />
          {placeholder}
        </label>
      )}
    </FormField>
  );
}

/** Nombre y tamaño de un archivo elegido, con acciones opcionales a la derecha. */
export function FileSummary({ file, children }: { file: File; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-subtle px-4 py-3">
      <FileText className="size-5 shrink-0 text-petrol" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-navy">{file.name}</span>
        <span className="text-xs text-ink-soft">{formatFileSize(file.size)}</span>
      </span>
      {children}
    </div>
  );
}
