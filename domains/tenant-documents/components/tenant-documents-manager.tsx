"use client";

import { ExternalLink, FileText, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { CONTEXT_DOCUMENTS_PURPOSE } from "../content/tenant-documents.content";
import { useRemoveDocument } from "../hooks/use-tenant-document-mutations.hooks";
import type {
  AddDocumentAction,
  RemoveDocumentAction,
  TenantDocument,
} from "../types/tenant-document.types";
import { AddDocumentDialog } from "./add-document-dialog";

interface TenantDocumentsManagerProps {
  documents: TenantDocument[];
  addAction: AddDocumentAction;
  removeAction: RemoveDocumentAction;
}

/**
 * Documentos de contexto del agente de IA: ver, agregar y eliminar. Lo usan
 * el panel global y el administrador del conjunto con sus propias acciones.
 */
export function TenantDocumentsManager({
  documents,
  addAction,
  removeAction,
}: TenantDocumentsManagerProps) {
  const [toRemove, setToRemove] = useState<TenantDocument | null>(null);
  const remove = useRemoveDocument(removeAction);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm text-ink-soft">
          {documents.length === 0
            ? `Aún no hay documentos. ${CONTEXT_DOCUMENTS_PURPOSE}`
            : CONTEXT_DOCUMENTS_PURPOSE}
        </p>
        <AddDocumentDialog action={addAction} />
      </div>

      {documents.length > 0 && (
        <ul className="flex flex-col divide-y divide-line">
          {documents.map((document) => (
            <li key={document.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <FileText className="size-6 shrink-0 text-petrol" aria-hidden="true" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center gap-1.5 text-sm font-medium text-navy underline-offset-4 hover:underline"
                >
                  <span className="truncate">{document.name}</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">(se abre en una pestaña nueva)</span>
                </a>
                <span className="truncate text-xs text-ink-soft">
                  {document.fileName} · {formatFileSize(document.sizeBytes)} ·{" "}
                  {formatDateTime(document.uploadedAt)}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Eliminar ${document.name}`}
                onClick={() => setToRemove(document)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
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
