import { DOCUMENT_TYPE_LABELS } from "@/domains/properties/content/property-labels";
import type { MemberProfile } from "../types/member-profile.types";

const EMPTY = "Sin registrar";

/** Nombre como aparece en la hoja de firmas; sin nombre en el censo, el correo. */
export function memberFullName({ firstName, lastName, email }: Pick<MemberProfile, "firstName" | "lastName" | "email">) {
  return [firstName, lastName].filter(Boolean).join(" ") || email;
}

export function memberDocument({ documentType, documentNumber }: Pick<MemberProfile, "documentType" | "documentNumber">) {
  if (!documentNumber) return EMPTY;
  return documentType ? `${DOCUMENT_TYPE_LABELS[documentType]} ${documentNumber}` : documentNumber;
}

export const signedByText = (name: string) => `Firmado electrónicamente por: ${name}`;
