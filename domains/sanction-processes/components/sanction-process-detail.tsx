import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Fact } from "@/components/shared/fact";
import { StatusPill } from "@/components/shared/status-pill";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDateTime } from "@/lib/format";
import { SANCTION_STATUS_LABELS, SANCTION_TYPE_INFO, sanctionTypeLabel } from "../content/sanction-labels";
import type { SanctionProcess } from "../types/sanction-process.types";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";

/** Datos generales del proceso; su trámite llegará con el flujo de cada tipo. */
export function SanctionProcessDetail({ process, scheme }: { process: SanctionProcess; scheme: UnitLocationScheme }) {
  return (
    <>
      <Link
        href={TENANT_ROUTES.sanctions}
        className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Procesos sancionatorios
      </Link>
      <PageHeader
        eyebrow="Proceso sancionatorio"
        title={process.code}
        description={SANCTION_TYPE_INFO[process.type].description}
      />

      <section className="grid gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
        <Fact label="Tipo">{sanctionTypeLabel(process.type)}</Fact>
        <Fact label="Inmueble">{formatUnitLocation(scheme, process.property)}</Fact>
        <Fact label="Fecha de creación">{formatDateTime(process.createdAt)}</Fact>
        <Fact label="Estado">
          <StatusPill {...SANCTION_STATUS_LABELS[process.status]} />
        </Fact>
        <Fact label="Año">{process.year}</Fact>
        <Fact label="Consecutivo">
          <span className="tabular-nums">{process.number}</span>
        </Fact>
      </section>

      <p className="rounded-card bg-subtle px-4 py-3 text-sm text-ink-soft">
        El trámite del proceso (citaciones, descargos, resoluciones y cierre) se gestionará aquí cuando
        esté disponible el flujo de {SANCTION_TYPE_INFO[process.type].label.toLowerCase()}.
      </p>
    </>
  );
}
