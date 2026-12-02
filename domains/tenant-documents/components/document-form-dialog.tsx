"use client";

import type { UseMutationResult } from "@tanstack/react-query";
import { useId, useState } from "react";
import type { z } from "zod";
import { DocumentFileField } from "@/components/shared/document-file-field";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { suggestDocumentName } from "@/lib/forms/named-documents";
import { DOCUMENT_NAME_MAX_LENGTH } from "@/lib/validation/document";
import { PDF_ACCEPT_ATTRIBUTE } from "@/lib/validation/pdf";
import type { ContextDocument } from "../types/tenant-document.types";

interface DocumentFormInput {
  name: string;
  file?: File;
}

type FieldErrors = Partial<Record<keyof DocumentFormInput, string>>;

interface DocumentFormDialogProps<Input extends DocumentFormInput> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  fileHint: string;
  filePlaceholder: string;
  initialName?: string;
  schema: z.ZodType<Input>;
  mutation: UseMutationResult<ContextDocument, Error, Input>;
}

/** Formulario de nombre + archivo de un documento de contexto (alta o edición). */
export function DocumentFormDialog<Input extends DocumentFormInput>({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  fileHint,
  filePlaceholder,
  initialName = "",
  schema,
  mutation,
}: DocumentFormDialogProps<Input>) {
  const nameId = useId();
  const [name, setName] = useState(initialName);
  const [file, setFile] = useState<File>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const pending = mutation.isPending;

  function changeOpen(next: boolean) {
    if (pending) return;
    onOpenChange(next);
    if (!next) {
      setName(initialName);
      setFile(undefined);
      setErrors({});
      mutation.reset();
    }
  }

  function chooseFile(next: File | undefined) {
    mutation.reset();
    setFile(next);
    setErrors((current) => ({ ...current, file: undefined }));
    if (next && !name.trim()) setName(suggestDocumentName(next));
  }

  function submit() {
    const parsed = schema.safeParse({ name, file });
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        fieldErrors[field] ??= issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    mutation.mutate(parsed.data, { onSuccess: () => changeOpen(false) });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent showCloseButton={!pending}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <DocumentFileField
            label="Archivo"
            hint={fileHint}
            placeholder={filePlaceholder}
            accept={PDF_ACCEPT_ATTRIBUTE}
            file={file}
            onFileChange={chooseFile}
            error={errors.file}
            disabled={pending}
          />
          <FormField id={nameId} label="Nombre del documento" error={errors.name}>
            <Input
              {...fieldA11y(nameId, errors.name)}
              value={name}
              maxLength={DOCUMENT_NAME_MAX_LENGTH}
              placeholder="Ej.: Reglamento de propiedad horizontal"
              disabled={pending}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({ ...current, name: undefined }));
              }}
            />
          </FormField>
          <FormAlert message={mutation.error?.message} />
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={pending} />}>
            Cancelar
          </DialogClose>
          <Button onClick={submit} disabled={pending}>
            {pending ? "Guardando…" : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
