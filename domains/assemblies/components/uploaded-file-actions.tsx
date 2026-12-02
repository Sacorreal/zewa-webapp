"use client";

import { Download, X } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { Button, buttonVariants } from "@/components/ui/button";
import type { UploadedFile } from "../types/assembly.types";

/**
 * Acción de un archivo del expediente: lo verificado solo se descarga; una
 * subida interrumpida (sin verificar) se puede cancelar mientras esté abierto.
 */
export function UploadedFileActions({
  file,
  canCancel,
  cancelling,
  onCancel,
}: {
  file: UploadedFile;
  canCancel: boolean;
  cancelling: boolean;
  onCancel: (id: string) => void;
}) {
  if (file.uploadStatus === "PENDING") {
    return (
      <span className="flex items-center gap-2">
        <StatusPill label="Subida sin terminar" tone="warning" />
        {canCancel && (
          <Button variant="ghost" size="sm" disabled={cancelling} onClick={() => onCancel(file.id)}>
            <X data-icon="inline-start" aria-hidden="true" />
            Cancelar
          </Button>
        )}
      </span>
    );
  }
  if (!file.url) return null;
  return (
    <a
      href={file.url}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <Download data-icon="inline-start" aria-hidden="true" />
      Descargar
    </a>
  );
}
