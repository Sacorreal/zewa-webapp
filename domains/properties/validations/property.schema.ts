import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { PROPERTY_OCCUPANCIES, PROPERTY_STATUSES } from "../types/property.types";

export const MAX_COEFFICIENT = 100;
const COEFFICIENT_DECIMALS = 6;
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

export const occupancySchema = z.enum(PROPERTY_OCCUPANCIES);

/** Lo que edita el administrador; la ubicación es de la estructura del conjunto. */
export const coefficientSchema = z.object({ coefficient: coefficientField });

export const updatePropertySchema = z
  .object({ coefficient: coefficientField.optional(), occupancy: occupancySchema.optional() })
  .refine((value) => value.coefficient !== undefined || value.occupancy !== undefined, "No hay cambios para guardar.");

export type CoefficientFormValues = z.input<typeof coefficientSchema>;
export type CoefficientInput = z.output<typeof coefficientSchema>;
export type UpdatePropertyInput = z.output<typeof updatePropertySchema>;

export const propertyIdSchema = z.uuid();

export const propertyListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  status: z.enum(PROPERTY_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type PropertyListQuery = z.infer<typeof propertyListQuerySchema>;
