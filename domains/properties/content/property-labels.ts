import type { Labeled } from "@/components/shared/status-pill";
import type {
  DocumentType,
  OccupantStatus,
  PropertyOccupancy,
  PropertyReference,
  PropertyRelation,
  PropertyStatus,
} from "../types/property.types";

/** Pendiente hasta que la persona confirme sus datos (flujo por correo, fuera de este alcance). */
export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, Labeled> = {
  PENDING: { label: "Pendiente", tone: "warning" },
  CONFIRMED: { label: "Confirmado", tone: "success" },
};

export const OCCUPANT_STATUS_LABELS: Record<OccupantStatus, Labeled> = {
  PENDING: { label: "Pendiente", tone: "warning" },
  CONFIRMED: { label: "Confirmado", tone: "success" },
};

export const OCCUPANCY_LABELS: Record<PropertyOccupancy, string> = {
  OWNER_OCCUPIED: "Habitado por el propietario",
  LEASED: "Arrendado",
  VACANT: "Desocupado",
};

export const RELATION_LABELS: Record<PropertyRelation, { singular: string; plural: string }> = {
  OWNER: { singular: "Propietario", plural: "Propietarios" },
  LESSEE: { singular: "Arrendatario", plural: "Arrendatarios" },
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  CC: "Cédula de ciudadanía",
  CE: "Cédula de extranjería",
  TI: "Tarjeta de identidad",
  PA: "Pasaporte",
  PPT: "Permiso por protección temporal",
  NIT: "NIT",
};

export const occupancyLabel = (occupancy: PropertyOccupancy | null) =>
  occupancy ? OCCUPANCY_LABELS[occupancy] : "Sin definir";

/** «Torre 1 · Apto 101». */
export const propertyLabel = ({ tower, unit }: Pick<PropertyReference, "tower" | "unit">) =>
  `Torre ${tower} · Apto ${unit}`;

const coefficientFormatter = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 6 });

/** Coeficiente de copropiedad en porcentaje. */
export const formatCoefficient = (value: number) => `${coefficientFormatter.format(value)} %`;
