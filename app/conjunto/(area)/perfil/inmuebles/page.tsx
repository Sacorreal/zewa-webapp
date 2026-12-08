import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionHeader } from "@/components/layout/section-header";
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
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Inmuebles" };

export default function PropertiesPage({ searchParams }: PageProps<"/conjunto/perfil/inmuebles">) {
  return (
    <>
      <SectionHeader
        title="Inmuebles"
        description="Unidades privadas, coeficientes de copropiedad y expensas comunes: la base del censo y de los procesos sancionatorios."
        actions={
          <Suspense>
            <PropertiesToolbarLoader />
          </Suspense>
        }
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

async function PropertiesToolbarLoader() {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.properties);
  return <PropertiesToolbar scheme={tenant.locationScheme} />;
}

async function PropertiesResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const [result, { tenant }] = await Promise.all([
    listProperties(propertyListQuerySchema.parse(firstValues(params))),
    requireTenantCapability(...VIEW_OR_MANAGE.properties),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <PropertiesTable properties={result.items} scheme={tenant.locationScheme} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.properties, params, page)}
      />
    </div>
  );
}
