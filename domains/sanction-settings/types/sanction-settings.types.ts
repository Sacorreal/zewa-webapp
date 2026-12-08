/** Plazos del cronograma sancionatorio en días hábiles (espejo de zewa-api). */
export interface SanctionSchedule {
  councilResponseDays: number;
  judicialMarginDays: number;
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
