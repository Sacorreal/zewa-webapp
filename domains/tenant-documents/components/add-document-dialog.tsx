"use client";

import { FilePlus2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CONTEXT_DOCUMENT_FORMATS_LABEL } from "@/lib/validation/document";
import { useAddDocument } from "../hooks/use-tenant-document-mutations.hooks";
import type { AddDocumentAction } from "../types/tenant-document.types";
import { addDocumentSchema } from "../validations/tenant-document.schema";
import { DocumentFormDialog } from "./document-form-dialog";

/** Agrega un documento de contexto (PDF o Markdown) con su nombre. */
export function AddDocumentDialog({
  action,
  description,
}: {
  action: AddDocumentAction;
  description: string;
}) {
  const [open, setOpen] = useState(false);
  const add = useAddDocument(action);

  return (
    <>
      <Button variant="outline" className="shrink-0" onClick={() => setOpen(true)}>
        <FilePlus2 data-icon="inline-start" aria-hidden="true" />
        Agregar documento
      </Button>
      <DocumentFormDialog
        open={open}
        onOpenChange={setOpen}
        title="Agregar documento"
        description={description}
        submitLabel="Agregar documento"
        fileHint={`${CONTEXT_DOCUMENT_FORMATS_LABEL}, hasta 20 MB.`}
        filePlaceholder="Selecciona el archivo"
        schema={addDocumentSchema}
        mutation={add}
      />
    </>
  );
}
