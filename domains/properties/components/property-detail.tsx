import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { StatusPill } from "@/components/shared/status-pill";
import { OccupantsSection } from "@/domains/census/components/occupants-section";
import { PetsSection } from "@/domains/census/components/unit-records/pets-section";
import { VehiclesSection } from "@/domains/census/components/unit-records/vehicles-section";
import type { Pet, Vehicle } from "@/domains/census/types/unit-records.types";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import {
  PROPERTY_STATUS_LABELS,
  agencyLabel,
  formatCoefficient,
  formatParking,
  formatMonthlyFee,
} from "../content/property-labels";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { PropertyDetail as PropertyDetailData, PropertyRelation } from "../types/property.types";
import { OccupancySelect } from "./occupancy-select";
import { PropertyAgencyDialog } from "./property-agency-dialog";
import { PropertyFormDialog } from "./property-form-dialog";

const LESSEES_LOCKED =
  "Solo se registran arrendatarios cuando el inmueble está arrendado. Cambia la ocupación para agregarlos.";
const RESIDENTS_LOCKED =
  "Un inmueble desocupado no tiene residentes. Cambia la ocupación para agregarlos.";

interface PropertyDetailProps {
  property: PropertyDetailData;
  vehicles: Vehicle[];
  pets: Pet[];
  scheme: UnitLocationScheme;
}

/** Ficha del inmueble: datos, ocupación y censo (personas, vehículos y mascotas). */
export function PropertyDetail({ property, vehicles, pets, scheme }: PropertyDetailProps) {
  const label = formatUnitLocation(scheme, property);
  const occupantsOf = (relation: PropertyRelation) =>
    property.occupants.filter((occupant) => occupant.relation === relation);
  const residents = occupantsOf("RESIDENT");
  const ownersNotResiding = occupantsOf("OWNER").filter(
    (owner) => !residents.some((resident) => resident.email === owner.email),
  );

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

      <section className="grid gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-2 sm:p-6 lg:grid-cols-3 xl:grid-cols-6">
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
        <Fact label="Inmobiliaria">
          <span className="flex items-center gap-1 font-heading text-base font-bold text-navy">
            {agencyLabel(property)}
            <PropertyAgencyDialog property={property} label={label} />
          </span>
        </Fact>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <OccupantsSection propertyId={property.id} relation="OWNER" occupants={occupantsOf("OWNER")} />
        <OccupantsSection
          propertyId={property.id}
          relation="LESSEE"
          occupants={occupantsOf("LESSEE")}
          lockedReason={property.occupancy === "LEASED" ? undefined : LESSEES_LOCKED}
        />
        <OccupantsSection
          propertyId={property.id}
          relation="RESIDENT"
          occupants={residents}
          lockedReason={property.occupancy === "VACANT" ? RESIDENTS_LOCKED : undefined}
          copyCandidates={ownersNotResiding}
        />
        <VehiclesSection propertyId={property.id} vehicles={vehicles} />
        <PetsSection propertyId={property.id} pets={pets} />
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
