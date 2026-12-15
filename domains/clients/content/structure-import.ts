import { csvColumnKey, unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import { MONTHLY_FEE_COLUMN } from "@/domains/properties/content/property-import";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp } from "@/lib/forms/csv-import";
import { PARKINGS_PER_UNIT_FIELD } from "@/lib/forms/parkings-per-unit";
import { unitLocationSchemeQuery } from "@/lib/forms/unit-location-scheme";
import type { UnitLocationSchemeInput } from "@/lib/validation/unit-location";
import { PARKINGS_PER_UNIT } from "@/lib/validation/parkings-per-unit";

const STRUCTURE_PURPOSE = "de la unidad (p. ej. 1, A o 101)";

/** Valor del formulario como cantidad válida; mientras se escribe, el valor por defecto. */
function parkingsCount(value: string | number): number {
  const count = Number(value);
  return Number.isInteger(count) && count >= PARKINGS_PER_UNIT.min && count <= PARKINGS_PER_UNIT.max
    ? count
    : PARKINGS_PER_UNIT.default;
}

/** Plantilla para el esquema elegido en el formulario de creación. */
export const newStructureTemplateHref = (location: UnitLocationSchemeInput, parkingsPerUnit: string): string =>
  `/admin/clients/plantilla-estructura?${unitLocationSchemeQuery(location)}&${new URLSearchParams({
    [PARKINGS_PER_UNIT_FIELD]: String(parkingsCount(parkingsPerUnit)),
  })}`;

/** Plantilla con el esquema guardado del cliente. */
export const clientStructureTemplateHref = (clientId: string): string =>
  `/admin/clients/${clientId}/plantilla-estructura`;

/**
 * Columnas opcionales de la estructura (espejo de `StructureCsv` de zewa-api):
 * el coeficiente y la expensa común de la unidad y un par de columnas por parqueadero, sin
 * sufijo si es uno solo y numeradas (`_1`, `_2`...) si son varios.
 */
function structureDataColumns(unitLabel: string, parkingsPerUnit: number): CsvColumnHelp[] {
  const parkings = Array.from({ length: parkingsPerUnit }, (_, index): CsvColumnHelp[] => {
    const suffix = parkingsPerUnit > 1 ? `_${index + 1}` : "";
    const which = parkingsPerUnit > 1 ? ` ${index + 1}` : "";
    return [
      {
        key: `numero_parqueadero${suffix}`,
        required: false,
        description: `Opcional. Número del parqueadero${which} de la unidad (p. ej. 12 o P-12).`,
      },
      {
        key: `coeficiente_parqueadero${suffix}`,
        required: false,
        description: `Opcional. Coeficiente de copropiedad del parqueadero${which} en porcentaje; exige su número.`,
      },
    ];
  });
  return [
    {
      key: `coeficiente_${csvColumnKey(unitLabel)}`,
      required: false,
      description: `Opcional. Coeficiente de copropiedad de la unidad (${unitLabel}) en porcentaje, con máximo 6 decimales (p. ej. 0,452300).`,
    },
    { ...MONTHLY_FEE_COLUMN, description: `Opcional. ${MONTHLY_FEE_COLUMN.description}` },
    ...parkings.flat(),
  ];
}

/** Ayuda de la plantilla de estructura (la plantilla la genera zewa-api). */
export const structureCsvColumns = (scheme: UnitLocationScheme, parkingsPerUnit: number): CsvColumnHelp[] => [
  ...unitLocationCsvColumns(scheme, STRUCTURE_PURPOSE),
  ...structureDataColumns(scheme.unitLabel, parkingsPerUnit),
];

const joinKeys = (keys: readonly string[]): string => keys.filter(Boolean).join(";");

/** «CSV con las columnas torre;apartamento y, opcionales, coeficiente_apartamento;…; una fila por unidad (máximo 2 MB).» */
export function structureHint(
  { grouped, sectionLabel, unitLabel }: UnitLocationSchemeInput,
  parkingsPerUnit: string,
): string {
  const required = joinKeys([grouped ? csvColumnKey(sectionLabel) : "", csvColumnKey(unitLabel)]);
  const optional = joinKeys(
    structureDataColumns(unitLabel || "Unidad", parkingsCount(parkingsPerUnit)).map(({ key }) => key),
  );
  return `CSV con las columnas ${required} y, opcionales, ${optional}; una fila por unidad (máximo 2 MB). La celda vacía deja el dato sin registrar.`;
}
