import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { StatusPill } from "@/components/shared/status-pill";
import { OccupantsSection } from "@/domains/census/components/occupants-section";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import {
  PROPERTY_STATUS_LABELS,
  formatCoefficient,
  formatParking,
  formatMonthlyFee,
} from "../content/property-labels";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { PropertyDetail as PropertyDetailData } from "../types/property.types";
import { OccupancySelect } from "./occupancy-select";
import { PropertyFormDialog } from "./property-form-dialog";

const LESSEES_LOCKED =
  "Solo se registran arrendatarios cuando el inmueble está arrendado. Cambia la ocupación para agregarlos.";

/** Ficha del inmueble: datos, ocupación y censo (propietarios y arrendatarios). */
export function PropertyDetail({ property, scheme }: { property: PropertyDetailData; scheme: UnitLocationScheme }) {
  const label = formatUnitLocation(scheme, property);
  const owners = property.occupants.filter(({ relation }) => relation === "OWNER");
  const lessees = property.occupants.filter(({ relation }) => relation === "LESSEE");
  const leased = property.occupancy === "LEASED";

  return (
    <>
      <SectionHeader
        leading={
          <Link
            href={TENANT_ROUTES.properties}
            className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Inmuebles
          </Link>
        }
        title={label}
        actions={<PropertyFormDialog property={property} label={label} />}
      />

      <section className="grid gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-2 sm:p-6 lg:grid-cols-3 xl:grid-cols-5">
        <Fact label="Coeficiente">
          <span className="font-heading text-xl font-bold text-navy tabular-nums">
            {formatCoefficient(property.coefficient)}
          </span>
        </Fact>
        <Fact label={property.parkings.length > 1 ? "Parqueaderos" : "Parqueadero"}>
          {property.parkings.length === 0 ? (
            <span className="font-heading text-xl font-bold text-navy">Sin parqueadero</span>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {property.parkings.map((parking) => (
                <li key={parking.number} className="font-heading text-base font-bold text-navy tabular-nums">
                  {formatParking(parking)}
                </li>
              ))}
            </ul>
          )}
        </Fact>
        <Fact label="Expensa común">
          <span className="font-heading text-xl font-bold text-navy tabular-nums">
            {formatMonthlyFee(property.monthlyFee)}
          </span>
        </Fact>
        <Fact label="Estado del censo">
          <StatusPill {...PROPERTY_STATUS_LABELS[property.status]} />
        </Fact>
        <Fact label="Ocupación">
          <OccupancySelect property={property} />
        </Fact>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <OccupantsSection propertyId={property.id} relation="OWNER" occupants={owners} />
        <OccupantsSection
          propertyId={property.id}
          relation="LESSEE"
          occupants={lessees}
          lockedReason={leased ? undefined : LESSEES_LOCKED}
        />
      </div>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</span>
      {children}
    </div>
  );
}
