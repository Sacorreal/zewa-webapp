import type { PropertyRelation } from "@/domains/properties/types/property.types";
import type { SanctionProcessStatus, SanctionProcessType } from "@/domains/sanction-processes/types/sanction-process.types";
import type { CouncilAuthorityBasis } from "@/domains/sanction-settings/types/sanction-settings.types";
import type { ClassificationConfirmation } from "./psc-classification.types";
import type { PscConciliation } from "./psc-conciliation.types";

/** Catálogos del registro del hecho PSC (espejo de zewa-api, `psc-incident.ts`). */
export const INCIDENT_TIME_KINDS = ["EXACT", "RANGE", "UNKNOWN"] as const;
export type IncidentTimeKind = (typeof INCIDENT_TIME_KINDS)[number];

export const REPORT_SOURCES = ["SECURITY", "ADMINISTRATION", "RESIDENT", "OTHER"] as const;
export type ReportSource = (typeof REPORT_SOURCES)[number];

export const OFFENDER_CAPACITIES = ["OWNER", "LESSEE", "RESIDENT", "VISITOR", "WORKER", "UNIDENTIFIED"] as const;
export type OffenderCapacity = (typeof OFFENDER_CAPACITIES)[number];

export const PSC_EVIDENCE_KINDS = ["PHOTO", "VIDEO_AUDIO", "SECURITY_LOG", "WRITTEN_COMPLAINT", "OTHER"] as const;
export type PscEvidenceKind = (typeof PSC_EVIDENCE_KINDS)[number];

export type PscRequirement = "TENANT_CODE" | "TENANT_CITY" | "FINE_SCHEDULE" | "COUNCIL_AUTHORITY" | "MONTHLY_FEE";

export interface PscRequirements {
  ready: boolean;
  missing: { requirement: PscRequirement; message: string }[];
}

export type RespondentCapacity = "LESSEE" | "OWNER";

export interface PscPerson {
  membershipId: string;
  name: string;
  email: string | null;
}

export interface PscRespondents {
  capacity: RespondentCapacity;
  people: PscPerson[];
  warning: "LEASED_WITHOUT_LESSEES" | null;
}

/** `GET /tenant/psc-cases/units/:propertyId`. */
export interface PscUnit {
  propertyId: string;
  unitLocation: string;
  monthlyFee: number | null;
  requirements: PscRequirements;
  respondents: PscRespondents;
  occupants: (PscPerson & { relation: PropertyRelation })[];
  previousCases: { id: string; code: string }[];
  /** Expedientes CONCILIADOS de la unidad, para un hecho por acuerdo incumplido. */
  conciliatedCases: { id: string; code: string }[];
}

export interface PscEvidence {
  id: string;
  kind: PscEvidenceKind;
  description: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export interface PscIncident {
  occurredOn: string;
  time: { kind: IncidentTimeKind; from: string | null; to: string | null };
  timeLabel: string;
  place: string;
  reportSource: ReportSource;
  reportSourceOther: string | null;
  reportSourceLabel: string;
  reporter: {
    name: string | null;
    contact: string | null;
    property: { id: string; section: string | null; unit: string; location: string } | null;
  };
  offenderCapacity: OffenderCapacity;
  description: string;
  affectedParty: { membershipId: string | null; name: string; email: string | null } | null;
  previousProcess: { id: string; code: string } | null;
  breachedAgreementProcess: { id: string; code: string } | null;
  councilAuthority: { basis: CouncilAuthorityBasis; text: string };
  updatedAt: string;
}

/** Acto expedido en la ficha (hoy, el auto de apertura). */
export interface PscCaseDocument {
  id: string;
  kind: string;
  title: string;
  issuedOn: string;
  url: string;
}

/** `GET /tenant/psc-cases/:processId`: ficha del hecho en REGISTRO, CLASIFICADO o ANULADO. */
export interface PscCase {
  process: {
    id: string;
    code: string;
    type: SanctionProcessType;
    status: SanctionProcessStatus;
    propertyId: string;
    createdAt: string;
  };
  unitLocation: string;
  monthlyFee: number | null;
  editable: boolean;
  incident: PscIncident;
  respondents: PscRespondents;
  evidence: PscEvidence[];
  /** Conducta confirmada por el Consejo; `null` mientras está en REGISTRO. */
  classification: ClassificationConfirmation | null;
  documents: PscCaseDocument[];
  /** Conciliación previa; `null` si el expediente no pasó por ella. */
  conciliation: PscConciliation | null;
  history: {
    fromStatus: SanctionProcessStatus;
    toStatus: SanctionProcessStatus;
    action: string;
    actorUserId: string | null;
    reason: string | null;
    createdAt: string;
  }[];
  audit: { id: string; action: string; actorUserId: string | null; createdAt: string }[];
}

export interface PscEvidenceTarget {
  id: string;
  uploadUrl: string;
  contentType: string;
}
