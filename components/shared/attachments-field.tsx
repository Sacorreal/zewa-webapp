"use client";

import { Paperclip, X } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/format";
import type { DirectUploadSteps, ReservedUpload } from "@/lib/uploads/use-direct-upload.hooks";
import { useDirectUpload } from "@/lib/uploads/use-direct-upload.hooks";

export interface UploadedAttachment {
  id: string;
  fileName: string;
  sizeBytes: number;
}

interface AttachmentsFieldProps {
  id: string;
  label: string;
  hint?: string;
  accept: string;
  max: number;
  value: UploadedAttachment[];
  onChange: (value: UploadedAttachment[]) => void;
  /** Validación de cortesía antes de subir (formato, tamaño). */
  validate: (file: File) => string | null;
  stepsFor: (file: File) => DirectUploadSteps<ReservedUpload & { id: string }>;
  /** Quitar un archivo ya subido (si el destino lo permite). */
  onRemove?: (attachment: UploadedAttachment) => Promise<void>;
  disabled?: boolean;
}

/** Pruebas o soportes con subida directa al storage, uno a uno y con progreso. */
export function AttachmentsField({
  id,
  label,
  hint,
  accept,
  max,
  value,
  onChange,
  validate,
  stepsFor,
  onRemove,
  disabled,
}: AttachmentsFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useDirectUpload<ReservedUpload & { id: string }>();
  const full = value.length >= max;

  function pick(file: File | undefined) {
    if (input.current) input.current.value = "";
    if (!file) return;
    const error = validate(file);
    if (error) {
      toast.error(error);
      return;
    }
    upload.mutate(
      { file, steps: stepsFor(file) },
      {
        onSuccess: (target) =>
          onChange([...value, { id: target.id, fileName: file.name, sizeBytes: file.size }]),
      },
    );
  }

  async function remove(attachment: UploadedAttachment) {
    await onRemove?.(attachment);
    onChange(value.filter(({ id: itemId }) => itemId !== attachment.id));
  }

  return (
    <FormField id={id} label={label} hint={hint ?? `Hasta ${max} archivos.`}>
      <ul className="flex flex-col gap-2">
        {value.map((attachment) => (
          <li
            key={attachment.id}
            className="flex items-center justify-between gap-2 rounded-md border border-line px-3 py-2 text-sm"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Paperclip className="size-4 shrink-0 text-ink-soft" aria-hidden="true" />
              <span className="truncate">{attachment.fileName}</span>
              <span className="shrink-0 text-xs text-ink-soft">{formatFileSize(attachment.sizeBytes)}</span>
            </span>
            {onRemove && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Quitar ${attachment.fileName}`}
                disabled={disabled}
                onClick={() => void remove(attachment)}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </li>
        ))}
      </ul>
      <input
        ref={input}
        {...fieldA11y(id, undefined, hint)}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled || full || upload.isPending}
        onChange={(event) => pick(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        disabled={disabled || full || upload.isPending}
        onClick={() => input.current?.click()}
      >
        <Paperclip aria-hidden="true" />
        {upload.isPending ? `Subiendo… ${upload.progress}%` : "Adjuntar archivo"}
      </Button>
    </FormField>
  );
}
