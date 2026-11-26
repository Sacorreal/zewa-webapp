import type { CsvColumnHelp } from "@/lib/forms/csv-import";

/** Ayuda de la plantilla de inmuebles (la plantilla la genera zewa-api). */
export const PROPERTY_CSV_COLUMNS: readonly CsvColumnHelp[] = [
  { key: "torre", required: true, description: "Torre, bloque o interior (p. ej. 1, A o Torre 3)." },
  { key: "apartamento", required: true, description: "Número del apartamento o de la casa." },
  {
    key: "coeficiente",
    required: true,
    description: "Coeficiente de copropiedad en porcentaje (p. ej. 0,8532). Acepta coma decimal.",
  },
];
