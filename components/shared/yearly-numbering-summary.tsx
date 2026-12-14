/** Estado de un consecutivo anual en el año en curso. */
export interface YearlyNumbering {
  year: number;
  /** Último consecutivo asignado o reservado (0 si el año no ha empezado). */
  lastNumber: number;
  nextNumber: number;
}

interface YearlyNumberingSummaryProps {
  numbering: YearlyNumbering;
  /** Cómo se muestra el próximo consecutivo (p. ej. el código completo del acta); por defecto, el número. */
  nextLabel?: string;
}

/** Último y próximo consecutivo del año; también sirve como vista de solo lectura. */
export function YearlyNumberingSummary({ numbering: { year, lastNumber, nextNumber }, nextLabel }: YearlyNumberingSummaryProps) {
  return (
    <dl className="grid grid-cols-2 gap-4 rounded-card bg-subtle px-4 py-3 text-sm">
      <div>
        <dt className="text-ink-soft">Último consecutivo {year}</dt>
        <dd className="font-semibold text-navy tabular-nums">{lastNumber > 0 ? lastNumber : "—"}</dd>
      </div>
      <div>
        <dt className="text-ink-soft">Próximo consecutivo</dt>
        <dd className="font-semibold text-navy tabular-nums">{nextLabel ?? nextNumber}</dd>
      </div>
    </dl>
  );
}
