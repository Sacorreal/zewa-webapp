import { z } from "zod";

export const CSV_MAX_BYTES = 2 * 1024 * 1024;
export const CSV_ACCEPT_ATTRIBUTE = ".csv,text/csv";

/** Validación de cortesía; zewa-api valida el archivo y cada fila. */
export const csvFileSchema = z
  .instanceof(File, { message: "Adjunta un archivo CSV." })
  .refine((file) => file.size > 0, "Adjunta un archivo CSV.")
  .refine((file) => file.size <= CSV_MAX_BYTES, "El archivo no puede superar 2 MB.")
  .refine(
    (file) => file.name.toLowerCase().endsWith(".csv"),
    "El archivo debe ser un CSV (guárdalo desde Excel como «CSV UTF-8»).",
  );

/** Resultado de una carga masiva (todo o nada). */
export interface CsvImportResult {
  created: number;
  updated: number;
}

/** «3 inmuebles nuevos y 2 actualizados»; omite los nuevos en cargas que solo actualizan. */
export function describeImport({ created, updated }: CsvImportResult, itemsLabel: string): string {
  return created > 0
    ? `${created} ${itemsLabel} nuevos y ${updated} actualizados`
    : `${updated} ${itemsLabel} actualizados`;
}

/** Ayuda que la pantalla muestra sobre cada columna de la plantilla. */
export interface CsvColumnHelp {
  key: string;
  required: boolean;
  description: string;
}
