import type { SummonsPreviewVariable } from "../types/psc-summons.types";

/** Secciones de la citación a descargos PSC en el orden del formato (vista previa del paso 5.4). */
export const SUMMONS_PREVIEW_SECTIONS: { key: SummonsPreviewVariable; label: string }[] = [
  { key: "reason", label: "Hechos" },
  { key: "occurredOn", label: "Fecha del hecho" },
  { key: "occurredTime", label: "Hora" },
  { key: "occurredPlace", label: "Lugar" },
  { key: "reportSource", label: "Fuente del reporte" },
  { key: "offenderCapacity", label: "Calidad del presunto infractor" },
  { key: "evidenceList", label: "Pruebas" },
  { key: "conduct", label: "Conducta" },
  { key: "infringedRule", label: "Norma infringida" },
  { key: "appliedModifiers", label: "Agravantes y atenuantes" },
  { key: "precedentsSummary", label: "Antecedentes" },
  { key: "sanctionDescription", label: "Sanción que se impondría" },
  { key: "sanctionBasis", label: "Fundamento de la tasación" },
];

export const CONCILIATION_PENDING_NOTICE =
  "Requiere conciliación previa ante el Comité de Convivencia: la citación se habilita cuando esa etapa esté disponible y se cumpla.";

export const PENDING_COUNCIL_LABEL = "Pendiente de fijación por el Consejo";
