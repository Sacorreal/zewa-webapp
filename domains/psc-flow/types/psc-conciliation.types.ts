import type { SanctionProcessStatus } from "@/domains/sanction-processes/types/sanction-process.types";

/** Resultados de la conciliación previa (espejo de `ConciliationOutcome` en zewa-api). */
export const CONCILIATION_OUTCOMES = ["AGREEMENT", "NO_AGREEMENT", "NO_SHOW", "WAIVED", "EXPIRED"] as const;
export type ConciliationOutcome = (typeof CONCILIATION_OUTCOMES)[number];

/** Los que registra el comité; el vencimiento lo fija el sistema. */
export const COMMITTEE_OUTCOMES = ["AGREEMENT", "NO_AGREEMENT", "NO_SHOW", "WAIVED"] as const;
export type CommitteeOutcome = (typeof COMMITTEE_OUTCOMES)[number];

export type WaiverChannel = "ONLINE" | "WRITTEN";

export interface ConciliationHearing {
  date: string;
  time: string;
  place: string;
}

/** Etapa de conciliación de la ficha PSC. */
export interface PscConciliation {
  enteredOn: string;
  termDays: number;
  deadline: string;
  businessDaysLeft: number;
  basis: string;
  parties: string;
  hearing: ConciliationHearing | null;
  scheduleCount: number;
  canSchedule: boolean;
  outcome: ConciliationOutcome | null;
  outcomeLabel: string | null;
  outcomeOn: string | null;
  waiver: { channel: WaiverChannel; byName: string | null; reason: string | null } | null;
  commitments: string[];
  record: { id: string; fileName: string; url: string } | null;
  recordedByName: string | null;
  committee: { name: string }[];
}

/** `GET /tenant/psc-conciliations`: bandeja del comité. */
export interface PscConciliationSummary {
  processId: string;
  code: string;
  status: SanctionProcessStatus;
  unitLocation: string;
  enteredOn: string;
  deadline: string;
  hearing: ConciliationHearing | null;
  outcome: ConciliationOutcome | null;
}

/** `POST /public/psc-conciliation-waivers/validate`. */
export interface ConciliationWaiverView {
  tenantName: string;
  tenantLogoUrl: string | null;
  processCode: string;
  unitLocation: string;
  recipientName: string;
  hearing: ConciliationHearing | null;
  deadline: string;
  open: boolean;
}

export interface ConciliationRecordTarget {
  id: string;
  uploadUrl: string;
  contentType: string;
}
