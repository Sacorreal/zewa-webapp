import type { CommitteeOutcome, ConciliationOutcome } from "../types/psc-conciliation.types";

export const CONCILIATION_OUTCOME_LABELS: Record<ConciliationOutcome, string> = {
  AGREEMENT: "Acuerdo",
  NO_AGREEMENT: "Sin acuerdo",
  NO_SHOW: "Inasistencia del investigado",
  WAIVED: "Renuncia del investigado",
  EXPIRED: "Plazo vencido sin resultado",
};

/** Qué pasa con el expediente según el resultado que registra el comité. */
export const COMMITTEE_OUTCOME_HINTS: Record<CommitteeOutcome, string> = {
  AGREEMENT: "El expediente queda CONCILIADO y se cierra sin sanción ni antecedente.",
  NO_AGREEMENT: "El expediente vuelve al Consejo para fijar el valor y citar a descargos.",
  NO_SHOW: "El expediente vuelve al Consejo para fijar el valor y citar a descargos.",
  WAIVED: "Renuncia por escrito entregada al comité: adjunte el escrito. El expediente continúa con la citación.",
};

export const CONCILIATION_RECORD_HINT = "Acta o constancia de la audiencia (o escrito de renuncia), PDF, JPG o PNG.";

export const NO_COMMITTEE_WARNING =
  "Nadie tiene vigente el rol de Comité de Convivencia: la audiencia no se puede programar. Asigne el rol en «Roles y responsabilidades»; el plazo corre igual.";

export const PENDING_COMMITTEE_LABEL = "Pendiente del Comité de Convivencia";
