export interface IpaAssembly {
  id: string;
  code: string;
  heldOn: string;
  type: "ORDINARY" | "EXTRAORDINARY";
}

/** Tasación prevista de una unidad del listado (sin IA). */
export type IpaItemAssessment =
  | {
      kind: "ASSESSED";
      amount: number;
      equivalence: string;
      occurrence: number;
      precedents: string[];
      ruleSource: "ASSEMBLY_SCHEDULE" | "TENANT_SCHEDULE" | "FALLBACK" | null;
    }
  | { kind: "NON_PECUNIARY"; measure: string }
  | { kind: "BLOCKED"; missing: string[] };

export interface IpaBatchItem {
  id: string;
  propertyId: string;
  section: string | null;
  unit: string;
  unitLocation: string;
  reason: string;
  ownerNames: string[];
  evidence: { fileName: string; status: "PENDING" | "UPLOADED" } | null;
  assessment: IpaItemAssessment | null;
  process: { id: string; code: string } | null;
}

export interface IpaBatch {
  id: string;
  status: "DRAFT" | "CONFIRMED";
  assembly: IpaAssembly;
  createdAt: string;
  confirmedAt: string | null;
  items: IpaBatchItem[];
  blockedCount: number;
  totalAmount: number;
}

export interface IpaBatchSummary {
  id: string;
  status: "DRAFT" | "CONFIRMED";
  assembly: IpaAssembly;
  itemCount: number;
  createdAt: string;
  confirmedAt: string | null;
}

export interface IpaBatchConfirmation {
  batchId: string;
  processes: { id: string; code: string; unitLocation: string }[];
}
