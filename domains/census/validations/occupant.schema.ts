import { z } from "zod";
import {
  DOCUMENT_TYPES,
  OCCUPANT_STATUSES,
  PROPERTY_RELATIONS,
} from "@/domains/properties/types/property.types";
import { paginationQueryShape } from "@/lib/api/paginated";
import { optionalPhoneField } from "@/lib/validation/contact";
import { emailField } from "@/lib/validation/credentials";

export const MEMBER_PROFILE_LIMITS = { firstName: 100, lastName: 100, documentNumber: 30 } as const;
const SEARCH_MAX_LENGTH = 100;
const DOCUMENT_NUMBER_PATTERN = /^[A-Z0-9-]{3,30}$/;

const nameField = (max: number, required: string, tooLong: string) =>
  z.string().trim().min(1, required).max(max, tooLong);

export const memberProfileShape = {
  firstName: nameField(
    MEMBER_PROFILE_LIMITS.firstName,
    "Los nombres son obligatorios.",
    `Los nombres no pueden superar ${MEMBER_PROFILE_LIMITS.firstName} caracteres.`,
  ),
  lastName: nameField(
    MEMBER_PROFILE_LIMITS.lastName,
    "Los apellidos son obligatorios.",
    `Los apellidos no pueden superar ${MEMBER_PROFILE_LIMITS.lastName} caracteres.`,
  ),
  documentType: z.enum(DOCUMENT_TYPES).or(z.literal("")),
  /** `1.023.456 789` → `1023456789`, como en zewa-api. */
  documentNumber: z
    .string()
    .transform((value) => value.replace(/[.\s]/g, "").toUpperCase())
    .refine(
      (value) => value === "" || DOCUMENT_NUMBER_PATTERN.test(value),
      "El número de documento solo admite letras, números y guiones (3 a 30 caracteres).",
    ),
  phone: optionalPhoneField,
};

export const requireDocumentType = <T extends { documentType: string; documentNumber: string }>(
  profile: T,
) => profile.documentNumber === "" || profile.documentType !== "";

export const DOCUMENT_TYPE_REQUIRED = { message: "Indica el tipo de documento.", path: ["documentType"] };

/** Datos personales que el conjunto registra de cada persona del censo. */
export const memberProfileSchema = z
  .object(memberProfileShape)
  .refine(requireDocumentType, DOCUMENT_TYPE_REQUIRED);

export const registerOccupantSchema = z
  .object({ ...memberProfileShape, email: emailField, relation: z.enum(PROPERTY_RELATIONS) })
  .refine(requireDocumentType, DOCUMENT_TYPE_REQUIRED);

export type MemberProfileFormValues = z.input<typeof memberProfileSchema>;
export type MemberProfileInput = z.output<typeof memberProfileSchema>;
export type RegisterOccupantFormValues = z.input<typeof registerOccupantSchema>;
export type RegisterOccupantInput = z.output<typeof registerOccupantSchema>;

export const occupantIdSchema = z.uuid();

export const censusListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  relation: z.enum(PROPERTY_RELATIONS).optional().catch(undefined),
  status: z.enum(OCCUPANT_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type CensusListQuery = z.infer<typeof censusListQuerySchema>;

/** Al API: lo vacío viaja como `null` (sin documento o sin teléfono). */
export function toProfilePayload({
  documentType,
  documentNumber,
  phone,
  firstName,
  lastName,
}: MemberProfileInput) {
  return {
    firstName,
    lastName,
    documentType: documentType || null,
    documentNumber: documentNumber || null,
    phone: phone || null,
  };
}
