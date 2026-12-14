import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SESSION_STAGES } from "../content/council-session-labels";
import type { CouncilSessionStatus } from "../types/council-sessions.types";

/** Etapa en curso de cada estado (índice en `SESSION_STAGES`). */
const CURRENT_STAGE: Record<Exclude<CouncilSessionStatus, "CANCELLED">, number> = {
  CONVENED: 0,
  AWAITING_MINUTES: 1,
  MINUTES_LOADED: 2,
  COLLECTING_SIGNATURES: 2,
  CLOSED: 3,
};

/** Convocatoria → Acta → Firmas → Cerrada. Sin convocatoria, la primera etapa se omite. */
export function SessionStages({ status, convened }: { status: CouncilSessionStatus; convened: boolean }) {
  if (status === "CANCELLED") return null;
  const current = CURRENT_STAGE[status];

  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Etapas de la sesión">
      {SESSION_STAGES.map((stage, index) => {
        const skipped = index === 0 && !convened;
        const done = index < current || (status === "CLOSED" && index === current);
        const active = index === current && !done;
        return (
          <li key={stage} className="flex items-center gap-2">
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1",
                done && !skipped && "border-petrol bg-sage text-petrol",
                active && "border-warning-ink bg-warning-soft font-medium text-warning-ink",
                !done && !active && "border-line text-ink-soft",
                skipped && "border-dashed text-ink-soft line-through",
              )}
            >
              {done && !skipped && <Check className="size-3.5" aria-hidden="true" />}
              {stage}
            </span>
            {index < SESSION_STAGES.length - 1 && <span className="h-px w-4 bg-line" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
