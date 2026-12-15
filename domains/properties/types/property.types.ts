import type { Paginated } from "@/lib/api/paginated";

export const PROPERTY_STATUSES = ["PENDING", "CONFIRMED"] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const PROPERTY_OCCUPANCIES = ["OWNER_OCCUPIED", "LEASED", "VACANT"] as const;
export type PropertyOccupancy = (typeof PROPERTY_OCCUPANCIES)[number];

export const PROPERTY_RELATIONS = ["OWNER", "LESSEE"] as const;
export type PropertyRelation = (typeof PROPERTY_RELATIONS)[number];

export const OCCUPANT_STATUSES = ["PENDING", "CONFIRMED"] as const;
export type OccupantStatus = (typeof OCCUPANT_STATUSES)[number];

export const DOCUMENT_TYPES = ["CC", "CE", "TI", "PA", "PPT", "NIT"] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/** Inmueble del conjunto (`GET /tenant/properties`). El estado lo deriva zewa-api. */
export interface PropertyParking {
  number: string;
  /** Coeficiente en porcentaje; `null` si no se registró. */
  coefficient: number | null;
}

export interface Property {
  id: string;
  section: string | null;
  unit: string;
  /** `null` mientras el administrador no lo registra. */
  coefficient: number | null;
  /** Parqueaderos privados de la unidad; los registra ZEWA con la estructura del conjunto. */
  parkings: PropertyParking[];
  /** Expensa común mensual en pesos; `null` mientras el administrador no la registra. */
  monthlyFee: number | null;
  occupancy: PropertyOccupancy | null;
  status: PropertyStatus;
  owners: number;
  lessees: number;
}

export interface PropertyReference {
  id: string;
  section: string | null;
  unit: string;
}

/** Propietario o arrendatario de un inmueble, con los datos que registra el conjunto. */
export interface Occupant {
  id: string;
  relation: PropertyRelation;
  status: OccupantStatus;
  email: string;
  firstName: string | null;
  lastName: string | null;
  documentType: DocumentType | null;
  documentNumber: string | null;
  phone: string | null;
  property: PropertyReference;
}

export interface PropertyDetail extends Property {
  occupants: Occupant[];
}

export interface PropertiesSummary {
  total: number;
  coefficientTotal: number;
  confirmed: number;
  pending: number;
  withoutOwners: number;
}

export type PropertyList = Paginated<Property>;
