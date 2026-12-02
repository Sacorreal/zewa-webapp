import type { Paginated } from "@/lib/api/paginated";

/** Sigla de cada tipo de proceso: Convivencia (PSC) e Incumplimiento Participación Asamblea (IPA). */
export const SANCTION_PROCESS_TYPES = ["PSC", "IPA"] as const;
export type SanctionProcessType = (typeof SANCTION_PROCESS_TYPES)[number];

/** Estados generales; los flujos de cada tipo agregarán sus etapas. */
export const SANCTION_PROCESS_STATUSES = ["OPEN", "CLOSED"] as const;
export type SanctionProcessStatus = (typeof SANCTION_PROCESS_STATUSES)[number];

export interface SanctionProcess {
  id: string;
  /** `[NDP]-[TIPO]-[AGRUPACIÓN+UNIDAD]-[AÑO]-[CONSECUTIVO]`, fijo desde su creación. */
  code: string;
  type: SanctionProcessType;
  year: number;
  number: number;
  status: SanctionProcessStatus;
  property: { id: string; section: string | null; unit: string };
  createdAt: string;
}

export type SanctionProcessList = Paginated<SanctionProcess>;

/** Consecutivo de un tipo en el año en curso. */
export interface SanctionNumbering {
  type: SanctionProcessType;
  year: number;
  /** Último consecutivo asignado o reservado (0 si el año no ha empezado). */
  lastNumber: number;
  nextNumber: number;
}
