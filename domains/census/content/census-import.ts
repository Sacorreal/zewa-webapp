import { unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp } from "@/lib/forms/csv-import";

const PERSON_CSV_COLUMNS: readonly CsvColumnHelp[] = [
  { key: "relacion", required: true, description: "PROPIETARIO o ARRENDATARIO." },
  { key: "nombres", required: true, description: "Nombres de la persona." },
  { key: "apellidos", required: true, description: "Apellidos de la persona." },
  {
    key: "tipo_documento",
    required: false,
    description: "CC, CE, TI, PA, PPT o NIT (obligatorio si hay número).",
  },
  { key: "numero_documento", required: false, description: "Número de documento, sin puntos." },
  { key: "telefono", required: false, description: "Teléfono de contacto." },
  {
    key: "correo",
    required: true,
    description: "Correo electrónico; con él la persona confirmará sus datos.",
  },
  {
    key: "ocupacion",
    required: false,
    description:
      "PROPIETARIO, ARRENDATARIO o DESOCUPADO. Si falta: arrendado cuando hay arrendatarios; si no, habitado por el propietario.",
  },
];

/** Ayuda de la plantilla del censo (la genera zewa-api con las columnas de ubicación del conjunto). */
export const censusCsvColumns = (scheme: UnitLocationScheme): CsvColumnHelp[] => [
  ...unitLocationCsvColumns(scheme, "del inmueble, como está en la estructura del conjunto"),
  ...PERSON_CSV_COLUMNS,
];
