import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { getPropertyPets, getPropertyVehicles } from "@/domains/census/services/unit-records.actions";
import { PropertyDetail } from "@/domains/properties/components/property-detail";
import { getProperty } from "@/domains/properties/services/properties.actions";
import { PropertySanctionHistory } from "@/domains/sanction-processes/components/property-sanction-history";
import { hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Inmueble" };

export default function PropertyPage({ params }: PageProps<"/conjunto/perfil/inmuebles/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PropertyContent params={params} />
    </Suspense>
  );
}

async function PropertyContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [property, { tenant }] = await Promise.all([getProperty(id), requireTenantCapability(...VIEW_OR_MANAGE.properties)]);
  if (!property) notFound();
  const [vehicles, pets] = await Promise.all([getPropertyVehicles(property.id), getPropertyPets(property.id)]);
  return (
    <>
      <PropertyDetail property={property} vehicles={vehicles} pets={pets} scheme={tenant.locationScheme} />
      {hasCapability(tenant.capabilities, ...VIEW_OR_MANAGE.sanctions) && (
        <Suspense fallback={null}>
          <PropertySanctionHistory propertyId={property.id} />
        </Suspense>
      )}
    </>
  );
}
