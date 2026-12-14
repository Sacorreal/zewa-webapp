import type { YearlyNumbering } from "@/components/shared/yearly-numbering-summary";

/** Consecutivo de las actas del Consejo en el año en curso. */
export interface CouncilMinutesNumbering extends YearlyNumbering {
  /** Código que tendrá la próxima acta, p. ej. `ACTA-CA-2026-001`. */
  nextCode: string;
}
