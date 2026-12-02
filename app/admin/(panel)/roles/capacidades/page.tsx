import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/shared/table-card";
import { CapabilitiesFilters } from "@/domains/authorization-catalog/components/capabilities-filters";
import { CapabilityFormDialog } from "@/domains/authorization-catalog/components/capability-form-dialog";
import { CatalogCapabilitiesTable } from "@/domains/authorization-catalog/components/catalog-capabilities-table";
import { listCatalogCapabilities } from "@/domains/authorization-catalog/services/authorization-catalog.actions";
import { capabilityQuerySchema } from "@/domains/authorization-catalog/validations/authorization-catalog.schema";
import { firstValues, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Capacidades" };

export default function CatalogCapabilitiesPage({ searchParams }: PageProps<"/admin/roles/capacidades">) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <CapabilityFormDialog />
      </div>
      <Suspense fallback={<Skeleton className="h-9" />}>
        <Filters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <CapabilitiesResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Filters() {
  const domains = [...new Set((await listCatalogCapabilities()).map(({ domain }) => domain))];
  return <CapabilitiesFilters domains={domains} />;
}

async function CapabilitiesResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = capabilityQuerySchema.parse(firstValues(await searchParams));
  return <CatalogCapabilitiesTable capabilities={await listCatalogCapabilities(query)} />;
}
