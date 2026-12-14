"use client";

import { YearlyNumberingForm } from "@/components/shared/yearly-numbering-form";
import { formatCouncilMinutesCode } from "../content/council-minutes-code";
import { useConfigureCouncilMinutesNumbering } from "../hooks/use-council-minutes-numbering.hooks";
import type { CouncilMinutesNumbering } from "../types/council-sessions.types";

/** Consecutivo inicial de las actas del Consejo para el año en curso (solo el Consejo). */
export function CouncilMinutesNumberingForm({ numbering }: { numbering: CouncilMinutesNumbering }) {
  const { year } = numbering;
  const configure = useConfigureCouncilMinutesNumbering();
  const codeOf = (next: number) => formatCouncilMinutesCode(year, next);

  return (
    <YearlyNumberingForm
      idPrefix="council-minutes-numbering"
      title="Actas del Consejo"
      description="Cada acta recibe su consecutivo al cargarla; el año es el de la fecha de la sesión y el consecutivo reinicia cada 1.º de enero."
      numbering={numbering}
      copy={{
        fromOneLabel: `la primera acta del año será la ${codeOf(1)}`,
        formatNext: codeOf,
        confirmTitle: (next) => `¿Iniciar las actas de ${year} en la ${codeOf(next)}?`,
        confirmDescription: (next) =>
          `La próxima acta que se cargue en ${year} será la ${codeOf(next)}. Las actas ya numeradas conservan su código y no podrás volver a un número menor.`,
      }}
      pending={configure.isPending}
      onConfigure={(nextNumber, onDone) => configure.mutate({ nextNumber }, { onSuccess: onDone })}
    />
  );
}
