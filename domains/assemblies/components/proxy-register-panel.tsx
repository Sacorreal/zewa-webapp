"use client";

import { FileSignature } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { DocumentFileField } from "@/components/shared/document-file-field";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import {
  isCompleteSelection,
  PropertyUnitSelect,
} from "@/domains/property-structure/components/property-unit-select";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme, UnitSelection } from "@/domains/property-structure/types/structure.types";
import { formatFileSize } from "@/lib/format";
import { PROXY_FILE_RULE } from "../content/assembly-labels";
import { useProxyUpload } from "../hooks/use-assembly-mutations.hooks";
import type { AssemblyDetail } from "../types/assembly.types";
import { UploadProgress } from "@/components/shared/upload-progress";

/** Mensaje de error de cortesía; zewa-api valida el inmueble, el formato y el PDF. */
function validationError(selection: UnitSelection | null, file: File | undefined): string | undefined {
  if (!isCompleteSelection(selection)) return "Elige la unidad.";
  if (!file) return "Elige el PDF del poder.";
  if (file.size === 0) return "El archivo está vacío.";
  if (file.size > PROXY_FILE_RULE.maxBytes) {
    return `El poder admite archivos de hasta ${formatFileSize(PROXY_FILE_RULE.maxBytes)}.`;
  }
  return undefined;
}

/**
 * Registra el poder de un inmueble (unidad de la estructura del conjunto) con
 * su PDF. Pide confirmación: un poder registrado no se modifica.
 */
export function ProxyRegisterPanel({ assembly, scheme }: { assembly: AssemblyDetail; scheme: UnitLocationScheme }) {
  const [selection, setSelection] = useState<UnitSelection | null>(null);
  const [file, setFile] = useState<File>();
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const upload = useProxyUpload(assembly.id);
  const firstUpload = assembly.status === "DRAFT";
  const label = isCompleteSelection(selection) ? formatUnitLocation(scheme, selection) : "";

  function review() {
    const message = validationError(selection, file);
    setError(message);
    if (!message) setConfirming(true);
  }

  function send() {
    setConfirming(false);
    if (!file || !isCompleteSelection(selection)) return;
    upload.mutate(
      { propertyId: selection.propertyId, file },
      {
        onSuccess: () => {
          setSelection(null);
          setFile(undefined);
          setFileKey((key) => key + 1);
        },
      },
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="type-h4 text-navy">Registrar poder</h2>
        <p className="text-sm text-ink-soft">
          Un poder por inmueble. Una vez registrado, el poder es de solo lectura.
        </p>
      </div>
      <FormAlert message={error ?? upload.error?.message} />

      <PropertyUnitSelect
        idPrefix="proxy"
        value={selection}
        onChange={(next) => {
          setSelection(next);
          setError(undefined);
        }}
        disabled={upload.isPending}
      />

      <DocumentFileField
        key={fileKey}
        label="Poder"
        hint={`${PROXY_FILE_RULE.formats} · hasta ${formatFileSize(PROXY_FILE_RULE.maxBytes)}`}
        placeholder="Elige el PDF del poder"
        accept={PROXY_FILE_RULE.accept}
        file={file}
        onFileChange={(next) => {
          setFile(next);
          setError(undefined);
        }}
        disabled={upload.isPending}
      />

      {upload.isPending && <UploadProgress progress={upload.progress} />}

      <div className="flex justify-end">
        <Button onClick={review} disabled={upload.isPending}>
          <FileSignature data-icon="inline-start" aria-hidden="true" />
          {upload.isPending ? "Registrando…" : "Registrar poder"}
        </Button>
      </div>

      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`¿Registrar el poder de ${label}?`}
        description={[
          `Se cargará «${file?.name ?? ""}» como poder de ${label}.`,
          "Una vez registrado no se podrá modificar ni eliminar.",
          firstUpload ? "Es el primer archivo del expediente: la fecha y el tipo de la asamblea quedarán fijos." : "",
        ]
          .filter(Boolean)
          .join(" ")}
        confirmLabel="Registrar poder"
        onConfirm={send}
      />
    </section>
  );
}
