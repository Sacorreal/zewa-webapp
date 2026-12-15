import type { LucideIcon } from "lucide-react";

interface UnitRecordsSectionProps {
  id: string;
  title: string;
  icon: LucideIcon;
  count: number;
  /** Alta (p. ej. el diálogo de un vehículo nuevo). */
  action: React.ReactNode;
  emptyText: string;
  children: React.ReactNode;
}

/** Marco de una lista de registros de la unidad (vehículos, mascotas) en la ficha del inmueble. */
export function UnitRecordsSection({ id, title, icon: Icon, count, action, emptyText, children }: UnitRecordsSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="flex items-center gap-2 type-h4 text-navy">
          <Icon className="size-5 text-petrol" aria-hidden="true" />
          {title} <span className="text-ink-soft tabular-nums">({count})</span>
        </h2>
        {action}
      </div>
      {count === 0 ? (
        <p className="text-sm text-ink-soft">{emptyText}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">{children}</ul>
      )}
    </section>
  );
}

/** Fila de un registro: datos a la izquierda, acciones a la derecha. */
export function UnitRecordItem({ children, actions }: { children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      <div className="flex gap-1">{actions}</div>
    </li>
  );
}
