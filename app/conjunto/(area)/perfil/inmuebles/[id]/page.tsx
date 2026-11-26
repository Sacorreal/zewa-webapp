import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PropertyDetail } from "@/domains/properties/components/property-detail";
import { getProperty } from "@/domains/properties/services/properties.actions";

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
  const property = await getProperty(id);
  if (!property) notFound();
  return <PropertyDetail property={property} />;
}
