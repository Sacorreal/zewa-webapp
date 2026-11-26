import type { Occupant } from "@/domains/properties/types/property.types";

/** Nombre completo o, si no se registró, el correo. */
export function occupantName({
  firstName,
  lastName,
  email,
}: Pick<Occupant, "firstName" | "lastName" | "email">): string {
  return [firstName, lastName].filter(Boolean).join(" ") || email;
}

export function occupantDocument({
  documentType,
  documentNumber,
}: Pick<Occupant, "documentType" | "documentNumber">): string {
  return documentNumber ? [documentType, documentNumber].filter(Boolean).join(" ") : "—";
}
