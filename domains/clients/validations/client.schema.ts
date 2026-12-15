import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { csvFileSchema } from "@/lib/forms/csv-import";
import { emailField } from "@/lib/validation/credentials";
import { logoFileField } from "@/lib/validation/logo";
import { nitField } from "@/lib/validation/nit";
import { tenantCodeField } from "@/lib/validation/tenant-code";
import { namedDocumentsField } from "@/lib/validation/document";
import { unitLocationSchemeSchema } from "@/lib/validation/unit-location";
import { parkingsPerUnitField } from "@/lib/validation/parkings-per-unit";
import { CLIENT_SORTS, CLIENT_STATUSES } from "../types/client.types";

export const CLIENT_NAME_MAX_LENGTH = 150;

const nameSchema = z
  .string()
  .trim()
  .min(1, "El nombre del conjunto es obligatorio.")
  .max(CLIENT_NAME_MAX_LENGTH, `El nombre no puede superar ${CLIENT_NAME_MAX_LENGTH} caracteres.`);

const taxIdSchema = nitField("El NIT es obligatorio.");

export const createClientSchema = z.object({
  name: nameSchema,
  taxId: taxIdSchema,
  code: tenantCodeField,
  administratorEmail: emailField,
  logo: logoFileField,
  documents: namedDocumentsField,
  /** Cómo se nombran agrupación y unidad; define las columnas del CSV de estructura. */
  location: unitLocationSchemeSchema,
  /** Máximo de parqueaderos por unidad; define las columnas de parqueaderos del CSV. */
  parkingsPerUnit: parkingsPerUnitField,
  /** Unidades del conjunto (CSV con las columnas del esquema): crea sus inmuebles. */
  structure: csvFileSchema,
});

export const updateClientSchema = z.object({
  name: nameSchema,
  taxId: taxIdSchema,
  code: tenantCodeField,
  location: unitLocationSchemeSchema,
  parkingsPerUnit: parkingsPerUnitField,
  logo: logoFileField,
  removeLogo: z.boolean(),
});

export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;

/** Filtros del listado leídos desde la URL (valores inválidos caen al defecto). */
export const clientListQuerySchema = z.object({
  search: z.string().trim().max(CLIENT_NAME_MAX_LENGTH).optional().catch(undefined),
  status: z.enum(CLIENT_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(10),
  sort: z.enum(CLIENT_SORTS).catch("createdAt:desc"),
});

export const changeStatusSchema = z.enum(["ACTIVE", "SUSPENDED"]);
export const clientIdSchema = z.uuid();
export const structureUnitIdSchema = z.uuid();
