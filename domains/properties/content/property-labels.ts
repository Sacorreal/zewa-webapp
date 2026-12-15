import type { Labeled } from "@/components/shared/status-pill";
import type {
  DocumentType,
  OccupantStatus,
  PropertyParking,
  PropertyOccupancy,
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

const coefficientFormatter = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 6 });

/** Coeficiente de copropiedad en porcentaje. */
export const formatCoefficient = (value: number | null) =>
  value === null ? "Sin registrar" : `${coefficientFormatter.format(value)} %`;

/** «P-12 · 0,05 %» o, sin coeficiente, «P-12». */
export const formatParking = ({ number, coefficient }: PropertyParking) =>
  coefficient === null ? number : `${number} · ${formatCoefficient(coefficient)}`;

const pesosFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** Expensa común mensual en pesos. */
export const formatMonthlyFee = (value: number | null) =>
  value === null ? "Sin registrar" : pesosFormatter.format(value);
