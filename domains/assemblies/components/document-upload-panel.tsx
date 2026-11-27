"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { DocumentFileField } from "@/components/shared/document-file-field";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatFileSize } from "@/lib/format";
import { countByType, isTypeExhausted } from "../content/assembly-documents";
import { DOCUMENT_TYPE_RULES } from "../content/assembly-labels";
import { useDocumentUpload } from "../hooks/use-assembly-mutations.hooks";
import {
  type AssemblyDetail,
  UPLOADABLE_DOCUMENT_TYPES,
  type UploadableDocumentType,
} from "../types/assembly.types";
import { ANNEX_NAME_MAX_LENGTH } from "../validations/assembly.schema";

const TYPE_ID = "document-type";
const NAME_ID = "annex-name";

/** Mensaje de error de cortesía; zewa-api vuelve a validar todo. */
function validationError(
  type: UploadableDocumentType | null,
  file: File | undefined,
  name: string,
): string | undefined {
  if (!type) return "Elige el tipo de documento.";
  const rule = DOCUMENT_TYPE_RULES[type];
  if (rule.requiresName && !name.trim()) return "Escribe el nombre del anexo.";
  if (!file) return "Elige el archivo.";
  if (file.size === 0) return "El archivo está vacío.";
  if (file.size > rule.maxBytes) {
    return `«${rule.label}» admite archivos de hasta ${formatFileSize(rule.maxBytes)}.`;
  }
  return undefined;
}

/**
 * Agrega un documento al expediente. Antes de subir pide confirmación: un
 * documento cargado no se puede quitar ni reemplazar.
 */
export function DocumentUploadPanel({ assembly }: { assembly: AssemblyDetail }) {
  const [type, setType] = useState<UploadableDocumentType | null>(null);
  const [file, setFile] = useState<File>();
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const upload = useDocumentUpload(assembly.id);

  const counts = countByType(assembly.documents);
  const items = UPLOADABLE_DOCUMENT_TYPES.map((value) => ({
    value,
    label: DOCUMENT_TYPE_RULES[value].label,
    disabled: isTypeExhausted(value, counts),
  }));
  const rule = type ? DOCUMENT_TYPE_RULES[type] : null;
  const firstDocument = assembly.status === "DRAFT";

  function chooseType(next: UploadableDocumentType) {
    setType(next);
    setFile(undefined);
    setError(undefined);
  }

  function review() {
    const message = validationError(type, file, name);
    setError(message);
    if (!message) setConfirming(true);
  }

  function send() {
    setConfirming(false);
    if (!type || !file) return;
    upload.mutate(
      { type, file, name },
      {
        onSuccess: () => {
          setType(null);
          setFile(undefined);
          setName("");
        },
      },
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="type-h4 text-navy">Cargar documento</h2>
        <p className="text-sm text-ink-soft">
          Los documentos cargados forman parte del expediente y no se pueden quitar ni reemplazar.
        </p>
      </div>
      <FormAlert message={error ?? upload.error?.message} />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={TYPE_ID} label="Tipo de documento">
          <Select
            items={items}
            value={type}
            disabled={upload.isPending}
            onValueChange={(value) => value && chooseType(value as UploadableDocumentType)}
          >
            <SelectTrigger {...fieldA11y(TYPE_ID)} className="w-full">
              <SelectValue placeholder="Elige el tipo" />
            </SelectTrigger>
            <SelectContent>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
                  {item.label}
                  {item.disabled && " (ya cargado)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        {rule?.requiresName && (
          <FormField id={NAME_ID} label="Nombre del anexo">
            <Input
              {...fieldA11y(NAME_ID)}
              value={name}
              maxLength={ANNEX_NAME_MAX_LENGTH}
              disabled={upload.isPending}
              placeholder="Ej.: Registro fotográfico"
              onChange={(event) => setName(event.target.value)}
            />
          </FormField>
        )}
      </div>

      {rule && (
        <DocumentFileField
          key={type}
          label="Archivo"
          hint={`${rule.formats} · hasta ${formatFileSize(rule.maxBytes)}`}
          placeholder="Elige el archivo desde tu equipo"
          accept={rule.accept}
          file={file}
          onFileChange={(next) => {
            setFile(next);
            setError(undefined);
          }}
          disabled={upload.isPending}
        />
      )}

      {upload.isPending && (
        <div className="flex flex-col gap-1.5" role="status" aria-live="polite">
          <div className="h-2 overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full rounded-full bg-petrol transition-[width]"
              style={{ width: `${upload.progress}%` }}
            />
          </div>
          <span className="text-xs text-ink-soft tabular-nums">
            {upload.progress < 100 ? `Subiendo… ${upload.progress} %` : "Verificando el archivo…"}
          </span>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={review} disabled={upload.isPending}>
          <Upload data-icon="inline-start" aria-hidden="true" />
          {upload.isPending ? "Subiendo…" : "Agregar al expediente"}
        </Button>
      </div>

      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="¿Agregar este documento al expediente?"
        description={[
          `Se cargará «${file?.name ?? ""}» como ${rule?.requiresName ? `anexo «${name.trim()}»` : `«${rule?.label ?? ""}»`}.`,
          "Una vez cargado no se podrá quitar ni reemplazar.",
          firstDocument ? "Es el primer documento: la fecha y el tipo de la asamblea quedarán fijos." : "",
        ]
          .filter(Boolean)
          .join(" ")}
        confirmLabel="Cargar documento"
        onConfirm={send}
      />
    </section>
  );
}
