import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { PROPERTY_OCCUPANCIES, PROPERTY_STATUSES } from "../types/property.types";

export const PROPERTY_CODE_MAX_LENGTH = 20;
export const MAX_COEFFICIENT = 100;
const COEFFICIENT_DECIMALS = 6;
const SEARCH_MAX_LENGTH = 100;

const codeField = (label: string, required: string) =>
  z
    .string()
    .trim()
    .min(1, required)
    .max(PROPERTY_CODE_MAX_LENGTH, `${label} no puede superar ${PROPERTY_CODE_MAX_LENGTH} caracteres.`);

/** Acepta coma o punto decimal y el símbolo `%`, como el CSV. */
const coefficientField = z
  .union([z.string(), z.number()])
  .transform((value) => (typeof value === "number" ? value : Number(value.replace("%", "").replace(",", ".").trim())))
  .pipe(
    z
      .number({ message: "El coeficiente debe ser un número." })
      .refine(Number.isFinite, "El coeficiente debe ser un número.")
      .positive("El coeficiente debe ser mayor que 0.")
      .max(MAX_COEFFICIENT, `El coeficiente es un porcentaje y no puede superar ${MAX_COEFFICIENT}.`)
      .refine(
        (value) => Number(value.toFixed(COEFFICIENT_DECIMALS)) === value,
        `El coeficiente admite máximo ${COEFFICIENT_DECIMALS} decimales.`,
      ),
  );

export const propertySchema = z.object({
  tower: codeField("La torre", "La torre es obligatoria."),
  unit: codeField("El apartamento", "El apartamento es obligatorio."),
  coefficient: coefficientField,
});

export const occupancySchema = z.enum(PROPERTY_OCCUPANCIES);

export const updatePropertySchema = propertySchema.extend({ occupancy: occupancySchema.optional() });

export type PropertyFormValues = z.input<typeof propertySchema>;
export type PropertyInput = z.output<typeof propertySchema>;
export type UpdatePropertyInput = z.output<typeof updatePropertySchema>;

export const propertyIdSchema = z.uuid();

export const propertyListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  status: z.enum(PROPERTY_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type PropertyListQuery = z.infer<typeof propertyListQuerySchema>;
