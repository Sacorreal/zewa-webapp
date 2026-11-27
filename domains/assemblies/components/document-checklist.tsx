import { CheckCircle2, Circle } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { DOCUMENT_TYPE_RULES } from "../content/assembly-labels";
import { countByType } from "../content/assembly-documents";
import { type AssemblyDocument, UPLOADABLE_DOCUMENT_TYPES } from "../types/assembly.types";

/** Estado de cada tipo de soporte: obligatorio u opcional, y si ya está en el expediente. */
export function DocumentChecklist({ documents }: { documents: AssemblyDocument[] }) {
  const counts = countByType(documents);

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <h2 className="type-h4 text-navy">Soportes del expediente</h2>
      <ul className="flex flex-col divide-y divide-line">
        {UPLOADABLE_DOCUMENT_TYPES.map((type) => {
          const rule = DOCUMENT_TYPE_RULES[type];
          const count = counts[type];
          const complete = count > 0;
          const Icon = complete ? CheckCircle2 : Circle;
          return (
            <li key={type} className="flex items-center gap-3 py-2.5">
              <Icon
                className={complete ? "size-5 shrink-0 text-petrol" : "size-5 shrink-0 text-mist"}
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium text-navy">{rule.label}</span>
                <span className="text-xs text-ink-soft">
                  {rule.multiple ? "Admite varios" : "Solo uno"} · {rule.formats}
                </span>
              </span>
              {rule.multiple && complete && (
                <span className="text-xs text-ink-soft tabular-nums">{count}</span>
              )}
              <StatusPill
                label={complete ? "Completo" : rule.required ? "Obligatorio" : "Opcional"}
                tone={complete ? "success" : rule.required ? "warning" : "neutral"}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
