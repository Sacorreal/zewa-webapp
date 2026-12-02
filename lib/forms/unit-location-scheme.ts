import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { UnitLocationSchemeInput } from "@/lib/validation/unit-location";

/**
 * Contrato de zewa-api para el esquema de ubicación (multipart y query):
 * `unitSectionLabel` vacío significa «sin agrupación» (un solo nivel).
 */
const SECTION_FIELD = "unitSectionLabel";
const UNIT_FIELD = "unitLabel";

export function unitLocationSchemeFields({ grouped, sectionLabel, unitLabel }: UnitLocationSchemeInput) {
  return { [SECTION_FIELD]: grouped ? sectionLabel.trim() : "", [UNIT_FIELD]: unitLabel.trim() };
}

export function appendUnitLocationScheme(formData: FormData, input: UnitLocationSchemeInput): FormData {
  for (const [key, value] of Object.entries(unitLocationSchemeFields(input))) formData.set(key, value);
  return formData;
}

/** Valores crudos (sin validar) para pasarlos al esquema zod. */
export function readUnitLocationScheme(formData: FormData) {
  const sectionLabel = formData.get(SECTION_FIELD);
  return {
    grouped: typeof sectionLabel === "string" && sectionLabel.trim() !== "",
    sectionLabel: sectionLabel ?? "",
    unitLabel: formData.get(UNIT_FIELD),
  };
}

/** Valores iniciales del formulario a partir del esquema guardado. */
export const unitLocationSchemeInput = ({ sectionLabel, unitLabel }: UnitLocationScheme): UnitLocationSchemeInput => ({
  grouped: sectionLabel !== null,
  sectionLabel: sectionLabel ?? "",
  unitLabel,
});

/** Query para pedir a zewa-api la plantilla de un esquema aún no guardado. */
export const unitLocationSchemeQuery = (input: UnitLocationSchemeInput): string =>
  new URLSearchParams(unitLocationSchemeFields(input)).toString();

/** Lee el esquema de la query de un Route Handler (zewa-api lo valida). */
export const unitLocationSchemeParams = (searchParams: URLSearchParams): Record<string, string> =>
  Object.fromEntries(
    [SECTION_FIELD, UNIT_FIELD].flatMap((key) => {
      const value = searchParams.get(key);
      return value === null ? [] : [[key, value]];
    }),
  );
