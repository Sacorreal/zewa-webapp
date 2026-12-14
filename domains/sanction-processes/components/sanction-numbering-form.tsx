"use client";

import { YearlyNumberingForm } from "@/components/shared/yearly-numbering-form";
import { SANCTION_TYPE_INFO, sanctionTypeLabel } from "../content/sanction-labels";
import { useConfigureSanctionNumbering } from "../hooks/use-sanction-numbering.hooks";
import type { SanctionNumbering } from "../types/sanction-process.types";

/** Consecutivo inicial de un tipo de proceso para el año en curso. */
export function SanctionNumberingForm({ numbering }: { numbering: SanctionNumbering }) {
  const { type, year } = numbering;
  const label = sanctionTypeLabel(type);
  const configure = useConfigureSanctionNumbering();

  return (
    <YearlyNumberingForm
      idPrefix={`numbering-${type.toLowerCase()}`}
      title={label}
      description={SANCTION_TYPE_INFO[type].description}
      numbering={numbering}
      copy={{
        fromOneLabel: "el primer proceso del año tendrá el consecutivo 1",
        confirmTitle: (next) => `¿Iniciar ${label} en el consecutivo ${next}?`,
        confirmDescription: (next) =>
          `El próximo proceso de este tipo en ${year} tendrá el consecutivo ${next}. Los procesos ya creados conservan su identificador y no podrás volver a un número menor.`,
      }}
      pending={configure.isPending}
      onConfigure={(nextNumber, onDone) => configure.mutate({ type, nextNumber }, { onSuccess: onDone })}
    />
  );
}
