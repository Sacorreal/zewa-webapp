import type { IpaFineUnit, SanctionSchedule } from "../types/sanction-settings.types";

export const SCHEDULE_FIELDS: readonly { key: keyof SanctionSchedule; label: string; hint: string }[] = [
  { key: "ipaDefenseDays", label: "Descargos IPA", hint: "Para presentar descargos desde la citación." },
  { key: "pscDefenseDays", label: "Descargos PSC", hint: "Para presentar descargos en convivencia." },
  { key: "councilResponseDays", label: "Respuesta del Consejo", hint: "Para decidir descargos y reposición (desde el recurso)." },
  { key: "appealDays", label: "Recurso de reposición", hint: "Desde la notificación de la resolución." },
  { key: "committeeConciliationDays", label: "Conciliación del comité", hint: "Solo PSC con conciliación previa." },
];

export const IPA_FINE_UNIT_LABELS: Record<IpaFineUnit, string> = {
  INSTALLMENTS: "Cuotas de expensa común",
  PERCENT: "Porcentaje de la cuota",
};

export const ipaFineWording = ({ unit, value }: { unit: IpaFineUnit; value: number }) =>
  unit === "INSTALLMENTS"
    ? `${value} ${value === 1 ? "cuota" : "cuotas"} de expensa común`
    : `${value} % de la cuota de expensa común`;

/** Ancla del formulario de la facultad del Consejo (enlazada desde los requisitos de apertura del PSC). */
export const COUNCIL_AUTHORITY_ANCHOR = "facultad-consejo";

/** Ancla de la habilitación de la etapa de conciliación en la configuración (enlazada desde la tabla de tasación). */
export const CONCILIATION_STAGE_ANCHOR = "etapa-conciliacion";
