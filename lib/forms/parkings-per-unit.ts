import { PARKINGS_PER_UNIT } from "@/lib/validation/parkings-per-unit";

/** Contrato de zewa-api (multipart y query) para el máximo de parqueaderos por unidad. */
export const PARKINGS_PER_UNIT_FIELD = "parkingsPerUnit";

export const parkingsPerUnitInput = (value: number = PARKINGS_PER_UNIT.default): string => String(value);

export const readParkingsPerUnit = (formData: FormData) => formData.get(PARKINGS_PER_UNIT_FIELD);

/** Lee el valor de la query de un Route Handler (zewa-api lo valida). */
export function parkingsPerUnitParams(searchParams: URLSearchParams): Record<string, string> {
  const value = searchParams.get(PARKINGS_PER_UNIT_FIELD);
  return value === null ? {} : { [PARKINGS_PER_UNIT_FIELD]: value };
}
