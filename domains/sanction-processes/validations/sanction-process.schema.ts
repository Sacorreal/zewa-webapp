import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { nextNumberRequestShape } from "@/lib/validation/yearly-numbering";
import { SANCTION_PROCESS_STATUSES, SANCTION_PROCESS_TYPES } from "../types/sanction-process.types";

const SEARCH_MAX_LENGTH = 80;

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

/** Lo que viaja a zewa-api. */
export const numberingRequestSchema = z.object({
  type: sanctionTypeSchema,
  ...nextNumberRequestShape,
});
export type NumberingRequest = z.infer<typeof numberingRequestSchema>;
