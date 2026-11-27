"use client";

import { Download, FileText, X } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState } from "@/components/shared/table-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { DOCUMENT_DISPLAY_ORDER } from "../content/assembly-documents";
import { documentTypeLabel } from "../content/assembly-labels";
import { useCancelUpload } from "../hooks/use-assembly-mutations.hooks";
import type { AssemblyDetail, AssemblyDocument } from "../types/assembly.types";

const byDisplayOrder = (a: AssemblyDocument, b: AssemblyDocument) =>
  DOCUMENT_DISPLAY_ORDER.indexOf(a.type) - DOCUMENT_DISPLAY_ORDER.indexOf(b.type);

/**
 * Documentos del expediente, de solo lectura. Únicamente una subida que no se
 * llegó a verificar (interrumpida) se puede cancelar.
 */
export function AssemblyDocumentsList({ assembly }: { assembly: AssemblyDetail }) {
  const cancel = useCancelUpload(assembly.id);
  const documents = [...assembly.documents].sort(byDisplayOrder);

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="El expediente aún no tiene documentos"
        description="Carga la convocatoria, el listado de asistencia y el acta para poder cerrarlo."
      />
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <h2 className="type-h4 text-navy">Documentos cargados</h2>
      <ul className="flex flex-col divide-y divide-line">
        {documents.map((document) => {
          const pending = document.uploadStatus === "PENDING";
          return (
            <li key={document.id} className="flex flex-wrap items-center gap-3 py-3">
              <FileText className="size-5 shrink-0 text-petrol" aria-hidden="true" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  {documentTypeLabel(document.type)}
                </span>
                <span className="truncate text-sm font-medium text-navy">
                  {document.type === "ANNEX" ? `${document.name} · ${document.fileName}` : document.fileName}
                </span>
                <span className="text-xs text-ink-soft">
                  {formatFileSize(document.sizeBytes)} · {formatDateTime(document.uploadedAt)}
                </span>
              </span>
              {pending ? (
                <>
                  <StatusPill label="Subida sin terminar" tone="warning" />
                  {assembly.status !== "CLOSED" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={cancel.isPending}
                      onClick={() => cancel.mutate(document.id)}
                    >
                      <X data-icon="inline-start" aria-hidden="true" />
                      Cancelar
                    </Button>
                  )}
                </>
              ) : (
                document.url && (
                  <a
                    href={document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Download data-icon="inline-start" aria-hidden="true" />
                    Descargar
                  </a>
                )
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
