"use client";

import { CONTEXT_DOCUMENT_FORMATS_LABEL } from "@/lib/validation/document";
import { useUpdateDocument } from "../hooks/use-tenant-document-mutations.hooks";
import type { ContextDocument, UpdateDocumentAction } from "../types/tenant-document.types";
import { editDocumentSchema } from "../validations/tenant-document.schema";
import { DocumentFormDialog } from "./document-form-dialog";

interface EditDocumentDialogProps {
  document: ContextDocument;
  action: UpdateDocumentAction;
  onClose: () => void;
}

/** Renombra un documento y, si se elige un archivo, reemplaza el actual. */
export function EditDocumentDialog({ document, action, onClose }: EditDocumentDialogProps) {
  const update = useUpdateDocument(action, document.id);

  return (
    <DocumentFormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="Editar documento"
      description={`Archivo actual: ${document.fileName}. Si eliges otro, reemplazará al actual como contexto del agente de IA.`}
      submitLabel="Guardar cambios"
      fileHint={`Opcional. ${CONTEXT_DOCUMENT_FORMATS_LABEL}, hasta 20 MB.`}
      filePlaceholder="Conservar el archivo actual"
      initialName={document.name}
      schema={editDocumentSchema}
      mutation={update}
    />
  );
}
