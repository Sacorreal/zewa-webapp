import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import {
  ASSEMBLY_STATUSES,
  ASSEMBLY_TYPES,
  UPLOADABLE_DOCUMENT_TYPES,
} from "../types/assembly.types";

const SEARCH_MAX_LENGTH = 50;
export const ANNEX_NAME_MAX_LENGTH = 150;
const FILE_NAME_MAX_LENGTH = 255;

const isCalendarDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

export const assemblySchema = z.object({
  type: z.enum(ASSEMBLY_TYPES, { message: "Elige el tipo de asamblea." }),
  heldOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Elige la fecha de la asamblea.")
    .refine(isCalendarDate, "La fecha no es válida."),
});

export type AssemblyInput = z.infer<typeof assemblySchema>;

export const assemblyIdSchema = z.uuid();

/** Archivo declarado para la subida directa al storage. */
const declaredFileShape = {
  fileName: z.string().trim().min(1).max(FILE_NAME_MAX_LENGTH),
  contentType: z.string().max(FILE_NAME_MAX_LENGTH),
  sizeBytes: z.number().int().positive("El archivo está vacío."),
};

export const documentUploadRequestSchema = z.object({
  type: z.enum(UPLOADABLE_DOCUMENT_TYPES),
  ...declaredFileShape,
  name: z.string().trim().max(ANNEX_NAME_MAX_LENGTH).optional(),
});

export type DocumentUploadRequest = z.infer<typeof documentUploadRequestSchema>;

/** Poder de un inmueble elegido de la estructura del conjunto, más su PDF. */
export const proxyUploadRequestSchema = z.object({
  propertyId: z.uuid("Elige la unidad."),
  ...declaredFileShape,
});

export const assemblyListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  type: z.enum(ASSEMBLY_TYPES).optional().catch(undefined),
  status: z.enum(ASSEMBLY_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type AssemblyListQuery = z.infer<typeof assemblyListQuerySchema>;
