import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { parsePesos } from "@/lib/validation/pesos";
import { PROPERTY_OCCUPANCIES, PROPERTY_STATUSES } from "../types/property.types";

export const MAX_COEFFICIENT = 100;
const COEFFICIENT_DECIMALS = 6;
const MONTHLY_FEE_MAX_DIGITS = 14;
const MONTHLY_FEE_FORMAT = "La expensa común debe ser un valor en pesos, sin decimales (p. ej. 350.000).";
const SEARCH_MAX_LENGTH = 100;

const toCoefficient = (value: string | number | null): number | null => {
  if (typeof value !== "string") return value;
  const cleaned = value.replace("%", "").replace(",", ".").trim();
  return cleaned === "" ? null : Number(cleaned);
};

/** Opcional (vacío → `null`, sin coeficiente). Acepta coma o punto decimal y el símbolo `%`, como el CSV. */
const coefficientField = z
  .union([z.string(), z.number(), z.null()])
  .transform(toCoefficient)
  .pipe(
    z
      .number({ message: "El coeficiente debe ser un número." })
      .refine(Number.isFinite, "El coeficiente debe ser un número.")
      .positive("El coeficiente debe ser mayor que 0.")
      .max(MAX_COEFFICIENT, `El coeficiente es un porcentaje y no puede superar ${MAX_COEFFICIENT}.`)
      .refine(
        (value) => Number(value.toFixed(COEFFICIENT_DECIMALS)) === value,
        `El coeficiente admite máximo ${COEFFICIENT_DECIMALS} decimales.`,
      )
      .nullable(),
  );

const monthlyFeeField = z
  .union([z.string(), z.number(), z.null()])
  .transform(parsePesos)
  .pipe(
    z
      .number({ message: MONTHLY_FEE_FORMAT })
      .int(MONTHLY_FEE_FORMAT)
      .positive("La expensa común debe ser mayor que 0.")
      .max(10 ** MONTHLY_FEE_MAX_DIGITS - 1, "La expensa común es demasiado alta.")
      .nullable(),
  );

export const occupancySchema = z.enum(PROPERTY_OCCUPANCIES);

/** Espejo de `AGENCY_NAME_MAX_LENGTH` de zewa-api. */
export const AGENCY_NAME_MAX_LENGTH = 120;
const agencyNameField = z
  .string()
  .trim()
  .max(AGENCY_NAME_MAX_LENGTH, `El nombre de la inmobiliaria no puede superar ${AGENCY_NAME_MAX_LENGTH} caracteres.`);

/** «Inmobiliaria SI/NO» del censo; sin inmobiliaria el nombre se borra. */
export const propertyAgencySchema = z
  .object({ managedByAgency: z.boolean(), agencyName: agencyNameField })
  .transform(({ managedByAgency, agencyName }) => ({
    managedByAgency,
    agencyName: managedByAgency ? agencyName || null : null,
  }));

export type PropertyAgencyFormValues = z.input<typeof propertyAgencySchema>;
export type PropertyAgencyInput = z.output<typeof propertyAgencySchema>;

/** Lo que edita el administrador en la ficha; la ubicación es de la estructura del conjunto. */
export const propertyValuesSchema = z.object({ coefficient: coefficientField, monthlyFee: monthlyFeeField });

export const updatePropertySchema = z
  .object({
    coefficient: coefficientField.optional(),
    monthlyFee: monthlyFeeField.optional(),
    occupancy: occupancySchema.optional(),
    managedByAgency: z.boolean().optional(),
    agencyName: agencyNameField.nullable().optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "No hay cambios para guardar.",
  );

export type PropertyValuesFormValues = z.input<typeof propertyValuesSchema>;
export type PropertyValuesInput = z.output<typeof propertyValuesSchema>;
export type UpdatePropertyInput = z.output<typeof updatePropertySchema>;

export const propertyIdSchema = z.uuid();

export const propertyListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  status: z.enum(PROPERTY_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type PropertyListQuery = z.infer<typeof propertyListQuerySchema>;
