import { COUNCIL_AUTHORITY_ANCHOR } from "@/domains/sanction-settings/content/sanction-settings-labels";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import type {
  IncidentTimeKind,
  OffenderCapacity,
  PscEvidenceKind,
  PscRequirement,
  ReportSource,
  RespondentCapacity,
} from "../types/psc-case.types";

export const INCIDENT_TIME_LABELS: Record<IncidentTimeKind, string> = {
  EXACT: "Hora exacta",
  RANGE: "Franja horaria",
  UNKNOWN: "Hora no determinada",
};

export const REPORT_SOURCE_LABELS: Record<ReportSource, string> = {
  SECURITY: "Personal de vigilancia",
  ADMINISTRATION: "Administración",
  RESIDENT: "Residente del conjunto",
  OTHER: "Otra fuente",
};

export const OFFENDER_CAPACITY_LABELS: Record<OffenderCapacity, string> = {
  OWNER: "Propietario",
  LESSEE: "Arrendatario",
  RESIDENT: "Residente",
  VISITOR: "Visitante",
  WORKER: "Trabajador o contratista",
  UNIDENTIFIED: "Persona no identificada",
};

export const PSC_EVIDENCE_KIND_LABELS: Record<PscEvidenceKind, string> = {
  PHOTO: "Fotografía",
  VIDEO_AUDIO: "Video o audio",
  SECURITY_LOG: "Minuta de vigilancia",
  WRITTEN_COMPLAINT: "Queja escrita",
  OTHER: "Otra",
};

export const RESPONDENT_CAPACITY_LABELS: Record<RespondentCapacity, string> = {
  LESSEE: "Arrendatarios de la unidad",
  OWNER: "Propietarios de la unidad",
};

export const LEASED_WITHOUT_LESSEES_WARNING =
  "La unidad está arrendada pero el censo no tiene arrendatarios: el proceso se dirige a los propietarios. Registra a los arrendatarios en el censo si corresponde.";

/** Dónde se resuelve cada requisito de apertura (CA-06). `null`: lo resuelve ZEWA. */
export const PSC_REQUIREMENT_LINKS: Record<PscRequirement, { href: string; label: string } | null> = {
  TENANT_CODE: null,
  TENANT_CITY: { href: TENANT_ROUTES.profile, label: "Completar el perfil del conjunto" },
  FINE_SCHEDULE: { href: TENANT_ROUTES.fineSchedule, label: "Ir a la tabla de tasación" },
  COUNCIL_AUTHORITY: {
    href: `${TENANT_ROUTES.sanctionNumbering}#${COUNCIL_AUTHORITY_ANCHOR}`,
    label: "Registrar la facultad del Consejo",
  },
  MONTHLY_FEE: null,
};
