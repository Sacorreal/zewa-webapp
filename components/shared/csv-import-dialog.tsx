"use client";

import { useMutation } from "@tanstack/react-query";
import { CircleCheck, Download, FileSpreadsheet, Upload } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/shared/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/actions/action-result";
import { ActionError, unwrapAction } from "@/lib/actions/unwrap-action";
import { toFormData } from "@/lib/forms/form-data";
import {
  CSV_ACCEPT_ATTRIBUTE,
  type CsvColumnHelp,
  type CsvImportResult,
  csvFileSchema,
  describeImport,
} from "@/lib/forms/csv-import";

interface CsvImportDialogProps<T extends CsvImportResult> {
  title: string;
  description: string;
  /** Server Action que recibe el archivo en el campo `file`. */
  action: (formData: FormData) => Promise<ActionResult<T>>;
  templateHref: string;
  columns: readonly CsvColumnHelp[];
  /** Sustantivo plural para el resumen («inmuebles», «registros»). */
  itemsLabel: string;
  /** Resumen propio de la carga; por defecto, nuevos y actualizados con `itemsLabel`. */
  describeResult?: (result: T) => string;
  /** Aviso bajo la descripción (p. ej. tratamiento de datos personales). */
  notice?: React.ReactNode;
}

/**
 * Carga masiva todo o nada: si una fila falla no se guarda nada y se listan
 * los errores por fila que devuelve zewa-api.
 */
export function CsvImportDialog<T extends CsvImportResult>({
  title,
  description,
  action,
  templateHref,
  columns,
  itemsLabel,
  describeResult = (result) => describeImport(result, itemsLabel),
  notice,
}: CsvImportDialogProps<T>) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File>();
  const [fileError, setFileError] = useState<string>();
  const upload = useMutation({
    mutationFn: (csv: File) => unwrapAction(action(toFormData({ file: csv }))),
    onSuccess: (result) => toast.success(`Carga completada: ${describeResult(result)}.`),
  });
  const rowErrors = upload.error instanceof ActionError ? upload.error.details.slice(1) : [];

  function reset() {
    setFile(undefined);
    setFileError(undefined);
    upload.reset();
    if (inputRef.current) inputRef.current.value = "";
  }

  function changeOpen(next: boolean) {
    if (upload.isPending) return;
    setOpen(next);
    if (!next) reset();
  }

  function chooseFile(next: File | undefined) {
    upload.reset();
    setFile(next);
    setFileError(undefined);
  }

  function submit() {
    const parsed = csvFileSchema.safeParse(file);
    if (!parsed.success) {
      setFileError(parsed.error.issues[0]?.message);
      return;
    }
    upload.mutate(parsed.data);
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Upload data-icon="inline-start" aria-hidden="true" />
        Cargar CSV
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!upload.isPending} className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          {upload.isSuccess ? (
            <ImportSummary summary={describeResult(upload.data)} />
          ) : (
            <div className="flex flex-col gap-4">
              {notice}
              <ColumnsHelp columns={columns} templateHref={templateHref} />

              <div className="flex flex-col gap-2">
                <input
                  ref={inputRef}
                  id={inputId}
                  type="file"
                  accept={CSV_ACCEPT_ATTRIBUTE}
                  className="sr-only"
                  disabled={upload.isPending}
                  onChange={(event) => chooseFile(event.target.files?.[0])}
                />
                <label
                  htmlFor={inputId}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line-strong bg-subtle px-4 py-3 text-sm hover:border-petrol"
                >
                  <FileSpreadsheet className="size-5 shrink-0 text-petrol" aria-hidden="true" />
                  <span className="min-w-0 truncate text-navy">
                    {file ? file.name : "Selecciona el archivo .csv (máximo 2 MB)"}
                  </span>
                </label>
                {fileError && (
                  <p role="alert" className="text-xs text-destructive">
                    {fileError}
                  </p>
                )}
              </div>

              <FormAlert message={upload.error?.message} />
              {rowErrors.length > 0 && (
                <ul
                  aria-label="Errores por fila"
                  className="max-h-48 overflow-y-auto rounded-lg border border-line bg-white px-4 py-3 text-xs text-destructive"
                >
                  {rowErrors.map((error) => (
                    <li key={error} className="py-0.5">
                      {error}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <DialogFooter>
            {upload.isSuccess ? (
              <DialogClose render={<Button />}>Listo</DialogClose>
            ) : (
              <>
                <DialogClose render={<Button variant="outline" disabled={upload.isPending} />}>
                  Cancelar
                </DialogClose>
                <Button onClick={submit} disabled={!file || upload.isPending}>
                  {upload.isPending ? "Cargando…" : "Cargar archivo"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ColumnsHelp({
  columns,
  templateHref,
}: {
  columns: readonly CsvColumnHelp[];
  templateHref: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-subtle p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-navy">Columnas del archivo</p>
        <a href={templateHref} download className={buttonVariants({ variant: "link", size: "sm" })}>
          <Download data-icon="inline-start" aria-hidden="true" />
          Descargar plantilla
        </a>
      </div>
      <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
        {columns.map((column) => (
          <div key={column.key} className="contents">
            <dt className="font-mono text-xs text-navy">
              {column.key}
              {column.required && <span className="text-destructive"> *</span>}
            </dt>
            <dd className="text-xs text-ink-soft">{column.description}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-ink-soft">
        <span className="text-destructive">*</span> Obligatoria. Guarda el archivo desde Excel como
        «CSV UTF-8»; se acepta punto y coma o coma como separador. Si una fila tiene errores, no se
        guarda ninguna.
      </p>
    </div>
  );
}

function ImportSummary({ summary }: { summary: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-sage p-4 text-sm text-petrol">
      <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
      <p>Carga completada: {summary}.</p>
    </div>
  );
}
