"use client";

import { FilePlus2 } from "lucide-react";
import { useId, useState } from "react";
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
import { CONTEXT_DOCUMENTS_PURPOSE } from "../content/tenant-documents.content";
import { useAddDocument } from "../hooks/use-tenant-document-mutations.hooks";
import type { AddDocumentAction } from "../types/tenant-document.types";
import { addDocumentSchema } from "../validations/tenant-document.schema";

type FieldErrors = Partial<Record<"name" | "file", string>>;

/** Agrega un documento de contexto (cualquier formato) con su nombre. */
export function AddDocumentDialog({ action }: { action: AddDocumentAction }) {
  const nameId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const add = useAddDocument(action);
  const pending = add.isPending;

  function changeOpen(next: boolean) {
    if (pending) return;
    setOpen(next);
    if (!next) {
      setName("");
      setFile(undefined);
      setErrors({});
      add.reset();
    }
  }

  function chooseFile(next: File | undefined) {
    add.reset();
    setFile(next);
    setErrors((current) => ({ ...current, file: undefined }));
    if (next && !name.trim()) setName(suggestDocumentName(next));
  }

  function submit() {
    const parsed = addDocumentSchema.safeParse({ name, file });
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        fieldErrors[field] ??= issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    add.mutate(parsed.data, { onSuccess: () => changeOpen(false) });
  }

  return (
    <>
      <Button variant="outline" className="shrink-0" onClick={() => setOpen(true)}>
        <FilePlus2 data-icon="inline-start" aria-hidden="true" />
        Agregar documento
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!pending}>
          <DialogHeader>
            <DialogTitle>Agregar documento</DialogTitle>
            <DialogDescription>{CONTEXT_DOCUMENTS_PURPOSE}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <DocumentFileField
              label="Archivo"
              hint="Cualquier formato, hasta 20 MB."
              placeholder="Selecciona el archivo"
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
            <FormAlert message={add.error?.message} />
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={pending} />}>
              Cancelar
            </DialogClose>
            <Button onClick={submit} disabled={pending}>
              {pending ? "Cargando…" : "Agregar documento"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
