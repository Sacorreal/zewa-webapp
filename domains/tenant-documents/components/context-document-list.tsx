import { ExternalLink, FileText, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatFileSize } from "@/lib/format";
import type { ContextDocument } from "../types/tenant-document.types";

interface ContextDocumentListProps {
  documents: readonly ContextDocument[];
  /** Sin `onEdit`/`onRemove` la lista es de solo lectura. */
  onEdit?: (document: ContextDocument) => void;
  onRemove?: (document: ContextDocument) => void;
}

/** Documentos de contexto con enlace de descarga y, si se permiten, sus acciones. */
export function ContextDocumentList({ documents, onEdit, onRemove }: ContextDocumentListProps) {
  return (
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
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Editar ${document.name}`}
              onClick={() => onEdit(document)}
            >
              <Pencil aria-hidden="true" />
            </Button>
          )}
          {onRemove && (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Eliminar ${document.name}`}
              onClick={() => onRemove(document)}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
