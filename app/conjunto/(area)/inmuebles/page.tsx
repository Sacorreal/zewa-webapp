import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/shared/pagination";
import { StatCardsSkeleton } from "@/components/shared/stat-cards";
import { TableSkeleton } from "@/components/shared/table-card";
import { PropertiesFilters } from "@/domains/properties/components/properties-filters";
import { PropertiesSummaryCards } from "@/domains/properties/components/properties-summary-cards";
import { PropertiesTable } from "@/domains/properties/components/properties-table";
import { PropertiesToolbar } from "@/domains/properties/components/properties-toolbar";
import { listProperties } from "@/domains/properties/services/properties.actions";
import { propertyListQuerySchema } from "@/domains/properties/validations/property.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Inmuebles" };

export default function PropertiesPage({ searchParams }: PageProps<"/conjunto/inmuebles">) {
  return (
    <>
      <PageHeader
        eyebrow="Copropiedad"
        title="Inmuebles"
        description="Torres, apartamentos y coeficientes de copropiedad: la base del censo y de los procesos de la asamblea."
        actions={<PropertiesToolbar />}
      />
      <Suspense fallback={<StatCardsSkeleton />}>
        <PropertiesSummaryCards />
      </Suspense>
      <Suspense>
        <PropertiesFilters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <PropertiesResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PropertiesResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const result = await listProperties(propertyListQuerySchema.parse(firstValues(params)));

  return (
    <div className="flex flex-col gap-4">
      <PropertiesTable properties={result.items} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.properties, params, page)}
      />
    </div>
  );
}
