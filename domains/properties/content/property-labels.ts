import type { Labeled } from "@/components/shared/status-pill";
import { formatPesos } from "@/lib/format";
import type {
  DocumentType,
  HouseholdKinship,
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
  RESIDENT: { singular: "Residente", plural: "Residentes" },
};

export const KINSHIP_LABELS: Record<HouseholdKinship, string> = {
  SPOUSE: "Cónyuge o compañero(a)",
  CHILD: "Hijo(a)",
  PARENT: "Padre o madre",
  SIBLING: "Hermano(a)",
  GRANDCHILD: "Nieto(a)",
  OTHER_RELATIVE: "Otro familiar",
  NON_RELATIVE: "No familiar",
};

/** «Inmobiliaria Andes», «Sí» (sin nombre) o «No». */
export const agencyLabel = ({ managedByAgency, agencyName }: { managedByAgency: boolean; agencyName: string | null }) =>
  managedByAgency ? (agencyName ?? "Sí") : "No";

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

/** Expensa común mensual en pesos. */
export const formatMonthlyFee = (value: number | null) => (value === null ? "Sin registrar" : formatPesos(value));
