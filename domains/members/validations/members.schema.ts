import { z } from "zod";
import {
  DOCUMENT_TYPE_REQUIRED,
  memberProfileShape,
  requireDocumentType,
} from "@/domains/census/validations/occupant.schema";
import { MANUAL_ROLES, ROLE_CODES, requiresContract } from "@/domains/tenant-auth/content/roles";
import { paginationQueryShape } from "@/lib/api/paginated";
import { emailField } from "@/lib/validation/credentials";
import { DOCUMENT_MAX_BYTES } from "@/lib/validation/document";
import { isPdfFile } from "@/lib/validation/pdf";
import { COUNTERPARTY_TYPES, MEMBERSHIP_STATUSES, PROXY_SCOPES } from "../types/members.types";

/** Espejo de los límites de zewa-api. */
export const MEMBERS_LIMITS = {
  notes: 500,
  reason: 500,
  counterpartyName: 200,
  counterpartyTaxId: 30,
  subject: 300,
  contractReference: 100,
  scopeDetails: 500,
  search: 100,
} as const;

export const ROLE_MATCHES = ["any", "all"] as const;
export type RoleMatch = (typeof ROLE_MATCHES)[number];

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;
const date = (message: string) => z.string().regex(CALENDAR_DATE, message);
const optionalDate = z.string().regex(CALENDAR_DATE, "Fecha no válida.").or(z.literal(""));
const optionalText = (max: number) =>
  z.string().trim().max(max, `Máximo ${max} caracteres.`);

const pdfFile = z
  .instanceof(File, { message: "Adjunta el documento." })
  .refine((file) => file.size > 0, "El documento está vacío.")
  .refine((file) => file.size <= DOCUMENT_MAX_BYTES, "El documento no puede superar 20 MB.")
  .refine(isPdfFile, "El documento debe ser un PDF.");

export const membershipIdSchema = z.uuid("Persona desconocida.");
export const assignmentIdSchema = z.uuid("Asignación desconocida.");
export const proxyAuthorizationIdSchema = z.uuid("Autorización desconocida.");

const roleList = z
  .string()
  .transform((value) => value.split(",").filter(Boolean))
  .pipe(z.array(z.enum(ROLE_CODES)))
  .optional()
  .catch(undefined);

/** Filtros del listado (RF-10), leídos desde la URL. */
export const memberListQuerySchema = z.object({
  search: z.string().trim().max(MEMBERS_LIMITS.search).optional().catch(undefined),
  roles: roleList,
  match: z.enum(ROLE_MATCHES).optional().catch(undefined),
  status: z.enum(MEMBERSHIP_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});
export type MemberListQuery = z.infer<typeof memberListQuerySchema>;

/** Vigencia, notas y contrato de una asignación (el contrato solo aplica a ciertos roles). */
const termsShape = {
  startsOn: optionalDate,
  endsOn: optionalDate,
  notes: optionalText(MEMBERS_LIMITS.notes),
  counterpartyType: z.enum(COUNTERPARTY_TYPES).or(z.literal("")),
  counterpartyName: optionalText(MEMBERS_LIMITS.counterpartyName),
  counterpartyTaxId: optionalText(MEMBERS_LIMITS.counterpartyTaxId),
  contractSubject: optionalText(MEMBERS_LIMITS.subject),
  contractReference: optionalText(MEMBERS_LIMITS.contractReference),
  file: pdfFile.optional(),
};

type Terms = { startsOn: string; endsOn: string; counterpartyType: string; counterpartyName: string; contractSubject: string };

function checkTerms(terms: Terms & { role?: string }, context: z.RefinementCtx): void {
  if (terms.startsOn && terms.endsOn && terms.endsOn < terms.startsOn) {
    context.addIssue({
      code: "custom",
      path: ["endsOn"],
      message: "La fecha de fin no puede ser anterior a la de inicio.",
    });
  }
  if (!terms.role || !requiresContract(terms.role)) return;
  const required = [
    ["counterpartyType", "Indica si el contrato es con una persona o una empresa."],
    ["counterpartyName", "Indica con quién es el contrato."],
    ["contractSubject", "Indica el objeto del contrato."],
  ] as const;
  for (const [path, message] of required) {
    if (!terms[path]) context.addIssue({ code: "custom", path: [path], message });
  }
}

export const assignRoleSchema = z
  .object({ role: z.enum(MANUAL_ROLES, "Elige el rol."), ...termsShape })
  .superRefine(checkTerms);
export type AssignRoleFormValues = z.input<typeof assignRoleSchema>;
export type AssignRoleInput = z.output<typeof assignRoleSchema>;

export const linkMemberSchema = z
  .object({ email: emailField, ...memberProfileShape, role: z.enum(MANUAL_ROLES, "Elige el rol."), ...termsShape })
  .refine(requireDocumentType, DOCUMENT_TYPE_REQUIRED)
  .superRefine(checkTerms);
export type LinkMemberFormValues = z.input<typeof linkMemberSchema>;
export type LinkMemberInput = z.output<typeof linkMemberSchema>;

/** Edición: el rol no cambia; el API conserva los datos del contrato que no lleguen. */
export const updateAssignmentSchema = z.object(termsShape).superRefine(checkTerms);
export type UpdateAssignmentFormValues = z.input<typeof updateAssignmentSchema>;
export type UpdateAssignmentInput = z.output<typeof updateAssignmentSchema>;

export const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Indica el motivo.")
    .max(MEMBERS_LIMITS.reason, `Máximo ${MEMBERS_LIMITS.reason} caracteres.`),
});
export type ReasonInput = z.infer<typeof reasonSchema>;

export const MEMBERSHIP_STATUS_TARGETS = ["ACTIVE", "SUSPENDED", "REVOKED"] as const;
export const membershipStatusSchema = reasonSchema.extend({
  status: z.enum(MEMBERSHIP_STATUS_TARGETS),
});
export type MembershipStatusInput = z.infer<typeof membershipStatusSchema>;

export const ATTORNEY_MODES = ["existing", "new"] as const;

export const proxyAuthorizationSchema = z
  .object({
    ownerOccupantId: z.uuid("Elige al propietario que otorga el poder."),
    attorneyMode: z.enum(ATTORNEY_MODES),
    attorneyMembershipId: z.string(),
    email: z.string(),
    ...memberProfileShape,
    firstName: z.string().trim(),
    lastName: z.string().trim(),
    scope: z.enum(PROXY_SCOPES, "Elige el alcance."),
    scopeDetails: optionalText(MEMBERS_LIMITS.scopeDetails),
    validFrom: date("Indica desde cuándo rige."),
    validUntil: date("Indica hasta cuándo rige."),
    file: pdfFile,
  })
  .superRefine((values, context) => {
    if (values.validUntil < values.validFrom) {
      context.addIssue({
        code: "custom",
        path: ["validUntil"],
        message: "La fecha de vencimiento no puede ser anterior a la de inicio.",
      });
    }
    if (values.attorneyMode === "existing") {
      if (!z.uuid().safeParse(values.attorneyMembershipId).success) {
        context.addIssue({ code: "custom", path: ["attorneyMembershipId"], message: "Elige a la persona apoderada." });
      }
      return;
    }
    if (!emailField.safeParse(values.email).success) {
      context.addIssue({ code: "custom", path: ["email"], message: "Indica un correo válido." });
    }
    if (!values.firstName) context.addIssue({ code: "custom", path: ["firstName"], message: "Los nombres son obligatorios." });
    if (!values.lastName) context.addIssue({ code: "custom", path: ["lastName"], message: "Los apellidos son obligatorios." });
    if (!requireDocumentType(values)) context.addIssue({ code: "custom", ...DOCUMENT_TYPE_REQUIRED });
  });
export type ProxyAuthorizationFormValues = z.input<typeof proxyAuthorizationSchema>;
export type ProxyAuthorizationInput = z.output<typeof proxyAuthorizationSchema>;

export const proxyListQuerySchema = z.object({
  status: z.enum(["ACTIVE", "SCHEDULED", "EXPIRED", "REVOKED"]).optional().catch(undefined),
  ...paginationQueryShape(),
});
export type ProxyListQuery = z.infer<typeof proxyListQuerySchema>;
