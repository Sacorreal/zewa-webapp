import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { SANCTION_PROCESS_STATUSES, SANCTION_PROCESS_TYPES } from "../types/sanction-process.types";

const SEARCH_MAX_LENGTH = 80;
export const MAX_SANCTION_NUMBER = 999_999;

export const sanctionProcessIdSchema = z.uuid();

export const sanctionTypeSchema = z.enum(SANCTION_PROCESS_TYPES, {
  message: "Elige el tipo de proceso que deseas iniciar.",
});

export const sanctionTypePickerSchema = z.object({ type: sanctionTypeSchema });
export type SanctionTypePickerInput = z.infer<typeof sanctionTypePickerSchema>;

export const sanctionListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  type: z.enum(SANCTION_PROCESS_TYPES).optional().catch(undefined),
  status: z.enum(SANCTION_PROCESS_STATUSES).optional().catch(undefined),
  /** Historial de una unidad privada. */
  propertyId: z.uuid().optional().catch(undefined),
  ...paginationQueryShape(),
});
export type SanctionListQuery = z.infer<typeof sanctionListQuerySchema>;

/** «Desde 1» o «desde un número específico» (nunca menor o igual al último asignado). */
export const NUMBERING_MODES = ["FROM_ONE", "CUSTOM"] as const;

export const sanctionNumberingSchema = (lastNumber: number) =>
  z
    .object({
      mode: z.enum(NUMBERING_MODES),
      nextNumber: z.coerce
        .number<string>({ message: "Escribe un número entero." })
        .int("Escribe un número entero.")
        .min(1, "El consecutivo empieza en 1.")
        .max(MAX_SANCTION_NUMBER, `El consecutivo no puede superar ${MAX_SANCTION_NUMBER}.`),
    })
    .transform(({ mode, nextNumber }) => ({ nextNumber: mode === "FROM_ONE" ? 1 : nextNumber }))
    .refine(({ nextNumber }) => nextNumber > lastNumber, {
      message: `Ya se asignó el consecutivo ${lastNumber}: el próximo debe ser mayor.`,
      path: ["nextNumber"],
    });

/** Lo que viaja a zewa-api. */
export const numberingRequestSchema = z.object({
  type: sanctionTypeSchema,
  nextNumber: z.number().int().min(1).max(MAX_SANCTION_NUMBER),
});
export type NumberingRequest = z.infer<typeof numberingRequestSchema>;
