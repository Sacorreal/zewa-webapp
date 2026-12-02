import { toFormData } from "@/lib/forms/form-data";
import type {
  AssignRoleInput,
  LinkMemberInput,
  ProxyAuthorizationInput,
  UpdateAssignmentInput,
} from "../validations/members.schema";

/** Lo vacío no viaja: el API aplica su valor por defecto (inicio hoy, sin fin). */
const present = (value: string | undefined) => (value ? value : undefined);

/** Campos multipart de vigencia y contrato que espera zewa-api (`RoleTermsDto`). */
function termsEntries(terms: UpdateAssignmentInput) {
  return {
    startsOn: present(terms.startsOn),
    notes: present(terms.notes),
    counterpartyType: present(terms.counterpartyType),
    counterpartyName: present(terms.counterpartyName),
    counterpartyTaxId: present(terms.counterpartyTaxId),
    contractSubject: present(terms.contractSubject),
    contractReference: present(terms.contractReference),
    file: terms.file,
  };
}

export const assignRoleBody = (input: AssignRoleInput): FormData =>
  toFormData({ role: input.role, endsOn: present(input.endsOn), ...termsEntries(input) });

export const linkMemberBody = (input: LinkMemberInput): FormData =>
  toFormData({
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    documentType: present(input.documentType),
    documentNumber: present(input.documentNumber),
    phone: present(input.phone),
    role: input.role,
    endsOn: present(input.endsOn),
    ...termsEntries(input),
  });

/** En la edición la fecha de fin siempre viaja: vacía la quita. */
export const updateAssignmentBody = (input: UpdateAssignmentInput): FormData =>
  toFormData({ endsOn: input.endsOn, ...termsEntries(input), notes: input.notes });

export const proxyAuthorizationBody = (input: ProxyAuthorizationInput): FormData =>
  toFormData({
    ownerOccupantId: input.ownerOccupantId,
    ...(input.attorneyMode === "existing"
      ? { attorneyMembershipId: input.attorneyMembershipId }
      : {
          attorneyEmail: input.email,
          attorneyFirstName: input.firstName,
          attorneyLastName: input.lastName,
          attorneyDocumentType: present(input.documentType),
          attorneyDocumentNumber: present(input.documentNumber),
          attorneyPhone: present(input.phone),
        }),
    scope: input.scope,
    scopeDetails: present(input.scopeDetails),
    validFrom: input.validFrom,
    validUntil: input.validUntil,
    file: input.file,
  });

/** Valores de un `FormData` de formulario como objeto (el archivo vacío se descarta). */
export function formValues(formData: FormData): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    values[key] = value instanceof File && value.size === 0 ? undefined : value;
  }
  return values;
}
