import type { ReactNode } from "react";

/** Dato etiquetado de la ficha de un registro (expediente, proceso…). */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</span>
      <span className="font-medium text-navy">{children}</span>
    </div>
  );
}
