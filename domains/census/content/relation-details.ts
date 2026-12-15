import type { PropertyRelation } from "@/domains/properties/types/property.types";

/** Datos de la relación con el inmueble que dependen de su tipo (espejo de zewa-api). */
export type RelationDetailField = "arrivalOn" | "kinship";

/** Llegada para arrendatarios y residentes; parentesco, solo residentes. */
export const RELATION_DETAIL_FIELDS: Record<PropertyRelation, readonly RelationDetailField[]> = {
  OWNER: [],
  LESSEE: ["arrivalOn"],
  RESIDENT: ["arrivalOn", "kinship"],
};

export const relationHas = (relation: PropertyRelation, field: RelationDetailField) =>
  RELATION_DETAIL_FIELDS[relation].includes(field);
