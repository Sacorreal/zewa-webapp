import { KINSHIP_LABELS } from "@/domains/properties/content/property-labels";
import type { Occupant } from "@/domains/properties/types/property.types";
import { ageFrom, formatCalendarDate } from "@/lib/format";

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

/** Datos del hogar para la ficha: parentesco, edad y llegada («Hijo(a) · 14 años · Llegó el 15 de marzo de 2024»). */
export function occupantHouseholdFacts({
  kinship,
  birthDate,
  arrivalOn,
}: Pick<Occupant, "kinship" | "birthDate" | "arrivalOn">): string[] {
  return [
    kinship && KINSHIP_LABELS[kinship],
    birthDate && `${ageFrom(birthDate)} años`,
    arrivalOn && `Llegó el ${formatCalendarDate(arrivalOn)}`,
  ].filter((fact): fact is string => Boolean(fact));
}

/** Celular y teléfonos 1 y 2 registrados. */
export const occupantPhones = ({ phone, landlinePhone, alternatePhone }: Pick<Occupant, "phone" | "landlinePhone" | "alternatePhone">) =>
  [phone, landlinePhone, alternatePhone].filter((value): value is string => Boolean(value));
