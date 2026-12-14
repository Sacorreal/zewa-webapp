import { Settings2 } from "lucide-react";
import Link from "next/link";
import { YearlyNumberingSummary } from "@/components/shared/yearly-numbering-summary";
import { buttonVariants } from "@/components/ui/button";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import type { CouncilMinutesNumbering } from "../types/council-sessions.types";

interface CouncilMinutesNumberingCardProps {
  numbering: CouncilMinutesNumbering;
  /** Muestra el acceso a la configuración (solo el Consejo la cambia). */
  canConfigure?: boolean;
}

/** Consecutivo de las actas en solo lectura. */
export function CouncilMinutesNumberingCard({ numbering, canConfigure = false }: CouncilMinutesNumberingCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="type-h4 text-navy">Consecutivo de actas</h2>
          <p className="text-sm text-ink-soft">
            Cada acta del Consejo recibe su número al cargarla, con el formato ACTA-CA-AAAA-NNN. El año es el de la
            fecha de la sesión y el consecutivo reinicia cada 1.º de enero.
          </p>
        </div>
        {canConfigure && (
          <Link href={TENANT_ROUTES.councilSessionsSettings} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Settings2 aria-hidden />
            Configurar
          </Link>
        )}
      </header>
      <YearlyNumberingSummary numbering={numbering} nextLabel={numbering.nextCode} />
    </section>
  );
}
