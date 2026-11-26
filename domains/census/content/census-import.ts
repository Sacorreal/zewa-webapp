import type { CsvColumnHelp } from "@/lib/forms/csv-import";

/** Ayuda de la plantilla del censo (la plantilla la genera zewa-api). */
export const CENSUS_CSV_COLUMNS: readonly CsvColumnHelp[] = [
  { key: "torre", required: true, description: "Torre del inmueble, como se registró en Inmuebles." },
  {
    key: "apartamento",
    required: true,
    description: "Apartamento o casa, como se registró en Inmuebles.",
  },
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
