"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { CONTEXT_DOCUMENTS_PURPOSE } from "../content/tenant-documents.content";
import { useRemoveDocument } from "../hooks/use-tenant-document-mutations.hooks";
import type { ContextDocument, DocumentActions } from "../types/tenant-document.types";
import { AddDocumentDialog } from "./add-document-dialog";
import { ContextDocumentList } from "./context-document-list";
import { EditDocumentDialog } from "./edit-document-dialog";

interface TenantDocumentsManagerProps {
  documents: ContextDocument[];
  actions: DocumentActions;
  /** Para qué usa el agente de IA estos documentos (varía según la capa). */
  purpose?: string;
}

/**
 * CRUD de documentos de contexto del agente de IA. Lo usan el contexto global
 * de ZEWA, el panel global (por cliente) y el administrador del conjunto, cada
 * uno con sus propias Server Actions.
 */
export function TenantDocumentsManager({
  documents,
  actions,
  purpose = CONTEXT_DOCUMENTS_PURPOSE,
}: TenantDocumentsManagerProps) {
  const [toEdit, setToEdit] = useState<ContextDocument | null>(null);
  const [toRemove, setToRemove] = useState<ContextDocument | null>(null);
  const remove = useRemoveDocument(actions.remove);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm text-ink-soft">
          {documents.length === 0 ? `Aún no hay documentos. ${purpose}` : purpose}
        </p>
        <AddDocumentDialog action={actions.add} description={purpose} />
      </div>

      {documents.length > 0 && (
        <ContextDocumentList documents={documents} onEdit={setToEdit} onRemove={setToRemove} />
      )}

      {toEdit && (
        <EditDocumentDialog
          key={toEdit.id}
          document={toEdit}
          action={actions.update}
          onClose={() => setToEdit(null)}
        />
      )}

      <ConfirmationDialog
        open={toRemove !== null}
        onOpenChange={(open) => !open && setToRemove(null)}
        title="Eliminar documento"
        description={`«${toRemove?.name ?? ""}» dejará de estar disponible como contexto para el agente de IA. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() =>
          toRemove && remove.mutate(toRemove, { onSuccess: () => setToRemove(null) })
        }
      />
    </div>
  );
}
