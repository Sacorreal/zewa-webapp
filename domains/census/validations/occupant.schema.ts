import { z } from "zod";
import {
  DOCUMENT_TYPES,
  HOUSEHOLD_KINSHIPS,
  OCCUPANT_STATUSES,
  type Occupant,
  PROPERTY_RELATIONS,
  type PropertyRelation,
} from "@/domains/properties/types/property.types";
import { paginationQueryShape } from "@/lib/api/paginated";
import { todayInColombia } from "@/lib/format";
import { optionalPhoneField } from "@/lib/validation/contact";
import { emailField } from "@/lib/validation/credentials";
import { relationHas } from "../content/relation-details";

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

/** Fecha opcional (`<input type="date">`, vacía = sin dato) que no puede ser futura. */
const pastDateField = (label: string) =>
  z.string().refine((value) => value === "" || value <= todayInColombia(), `${label} no puede ser una fecha futura.`);

/** Datos del formato del censo: teléfonos adicionales, nacimiento y, según la relación, llegada y parentesco. */
const censusDetailsShape = {
  landlinePhone: optionalPhoneField,
  alternatePhone: optionalPhoneField,
  birthDate: pastDateField("La fecha de nacimiento"),
  arrivalOn: pastDateField("La fecha de llegada"),
  kinship: z.enum(HOUSEHOLD_KINSHIPS).or(z.literal("")),
};

/** Alta y edición de una persona del censo (en edición, correo y relación no cambian). */
export const occupantFormSchema = z
  .object({
    ...memberProfileShape,
    ...censusDetailsShape,
    email: emailField,
    relation: z.enum(PROPERTY_RELATIONS),
  })
  .refine(requireDocumentType, DOCUMENT_TYPE_REQUIRED);

export type MemberProfileFormValues = z.input<typeof memberProfileSchema>;
export type MemberProfileInput = z.output<typeof memberProfileSchema>;
export type OccupantFormValues = z.input<typeof occupantFormSchema>;
export type OccupantFormInput = z.output<typeof occupantFormSchema>;

/**
 * Valores del formulario a partir de una persona del censo. Con otra
 * `relation` sirve para registrarla de nuevo en el inmueble (p. ej. el
 * propietario que también reside en él) sin volver a escribir sus datos.
 */
export function occupantFormValuesOf(
  occupant: Occupant,
  relation: PropertyRelation = occupant.relation,
): OccupantFormValues {
  const sameRelation = relation === occupant.relation;
  return {
    firstName: occupant.firstName ?? "",
    lastName: occupant.lastName ?? "",
    documentType: occupant.documentType ?? "",
    documentNumber: occupant.documentNumber ?? "",
    phone: occupant.phone ?? "",
    landlinePhone: occupant.landlinePhone ?? "",
    alternatePhone: occupant.alternatePhone ?? "",
    birthDate: occupant.birthDate ?? "",
    arrivalOn: sameRelation ? (occupant.arrivalOn ?? "") : "",
    kinship: sameRelation ? (occupant.kinship ?? "") : "",
    email: occupant.email,
    relation,
  };
}

export const occupantIdSchema = z.uuid();

export const censusListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  relation: z.enum(PROPERTY_RELATIONS).optional().catch(undefined),
  status: z.enum(OCCUPANT_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type CensusListQuery = z.infer<typeof censusListQuerySchema>;

/**
 * Cuerpo del censo para zewa-api: perfil, teléfonos y nacimiento, y solo los
 * datos que admite la relación (los demás viajan como `null`).
 */
export function toOccupantPayload(input: OccupantFormInput) {
  const { relation, landlinePhone, alternatePhone, birthDate, arrivalOn, kinship } = input;
  return {
    ...toProfilePayload(input),
    landlinePhone: landlinePhone || null,
    alternatePhone: alternatePhone || null,
    birthDate: birthDate || null,
    arrivalOn: relationHas(relation, "arrivalOn") ? arrivalOn || null : null,
    kinship: relationHas(relation, "kinship") ? kinship || null : null,
  };
}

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
