"use client";

import { FileSignature } from "lucide-react";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { useCancelProxyUpload } from "../hooks/use-assembly-mutations.hooks";
import type { AssemblyDetail } from "../types/assembly.types";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { UploadedFileActions } from "./uploaded-file-actions";

/** Columnas de ubicación con los nombres del conjunto (sin agrupación, solo la unidad). */
const columnsOf = ({ sectionLabel, unitLabel }: UnitLocationScheme): string[] => [
  ...(sectionLabel ? [sectionLabel] : []),
  unitLabel,
  "Archivo",
  "Registrado",
  "",
];

/** Poderes de la asamblea por agrupación y unidad (zewa-api ya los entrega ordenados); solo lectura. */
export function AssemblyProxiesList({ assembly, scheme }: { assembly: AssemblyDetail; scheme: UnitLocationScheme }) {
  const cancel = useCancelProxyUpload(assembly.id);
  const registered = assembly.proxies.filter(({ uploadStatus }) => uploadStatus === "UPLOADED").length;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="type-h4 text-navy">Poderes registrados</h2>
        <span className="text-sm text-ink-soft tabular-nums">
          {registered} {registered === 1 ? "inmueble representado" : "inmuebles representados"}
        </span>
      </div>
      {assembly.proxies.length === 0 ? (
        <EmptyState
          icon={FileSignature}
          title="La asamblea no tiene poderes registrados"
          description="Registra uno por cada inmueble que se hizo representar en la asamblea."
        />
      ) : (
        <TableCard columns={columnsOf(scheme)}>
          {assembly.proxies.map((proxy) => (
            <TableRow key={proxy.id}>
              {scheme.sectionLabel && <TableCell className="px-4 font-medium text-navy">{proxy.section}</TableCell>}
              <TableCell className="px-4 font-medium text-navy">{proxy.unit}</TableCell>
              <TableCell className="max-w-56 px-4">
                <span className="flex flex-col">
                  <span className="truncate text-sm text-navy">{proxy.fileName}</span>
                  <span className="text-xs text-ink-soft">{formatFileSize(proxy.sizeBytes)}</span>
                </span>
              </TableCell>
              <TableCell className="px-4 text-sm text-ink-soft">{formatDateTime(proxy.uploadedAt)}</TableCell>
              <TableCell className="px-4 text-right">
                <UploadedFileActions
                  file={proxy}
                  canCancel={assembly.status !== "CLOSED"}
                  cancelling={cancel.isPending}
                  onCancel={cancel.mutate}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableCard>
      )}
    </section>
  );
}
