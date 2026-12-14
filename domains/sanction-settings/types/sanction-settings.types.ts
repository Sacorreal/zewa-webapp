/** Plazos del cronograma sancionatorio en días hábiles (espejo de zewa-api). */
export interface SanctionSchedule {
  councilResponseDays: number;
  ipaDefenseDays: number;
  pscDefenseDays: number;
  appealDays: number;
  committeeConciliationDays: number;
}

export interface SanctionScheduleView extends SanctionSchedule {
  isDefault: boolean;
  defaults: SanctionSchedule;
  updatedAt: string | null;
}

export type IpaFineUnit = "INSTALLMENTS" | "PERCENT";

export interface IpaFineSetting {
  unit: IpaFineUnit;
  value: number;
  basis: string;
}

export interface IpaFineSettingView {
  setting: IpaFineSetting | null;
  updatedAt: string | null;
}

/** Documento, artículo y numeral que delega la facultad sancionatoria en el Consejo (espejo de zewa-api). */
export interface CouncilAuthorityBasis {
  document: string;
  article: string;
  numeral: string | null;
}

export interface CouncilAuthorityView {
  basis: CouncilAuthorityBasis | null;
  text: string | null;
  updatedAt: string | null;
}

/** `GET /tenant/sanction-settings/conciliation-stage`: etapa de conciliación previa (CA-12). */
export interface ConciliationStageView {
  enabled: boolean;
  /** Miembros vigentes del Comité de Convivencia. */
  committee: { name: string }[];
  /** Conductas de la tabla vigente que exigen la conciliación. */
  requiringConducts: { key: string; name: string }[];
  updatedAt: string | null;
}
