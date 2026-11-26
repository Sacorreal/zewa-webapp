import type { ReactNode } from "react";

interface SectionHeaderProps {
  title: string;
  description?: string;
  /** Contenido sobre el título (p. ej. un enlace de regreso). */
  leading?: ReactNode;
  actions?: ReactNode;
}

/** Encabezado de una sección dentro de una página que ya tiene su `<h1>`. */
export function SectionHeader({ title, description, leading, actions }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        {leading}
        <h2 className="type-h4 break-words text-navy">{title}</h2>
        {description && <p className="type-small text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
