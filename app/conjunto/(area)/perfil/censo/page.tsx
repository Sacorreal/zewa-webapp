import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { CensusFilters } from "@/domains/census/components/census-filters";
import { CensusTable } from "@/domains/census/components/census-table";
import { CensusToolbar } from "@/domains/census/components/census-toolbar";
import { listCensus } from "@/domains/census/services/census.actions";
import { censusListQuerySchema } from "@/domains/census/validations/occupant.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Censo" };

export default function CensusPage({ searchParams }: PageProps<"/conjunto/perfil/censo">) {
  return (
    <>
      <SectionHeader
        title="Censo"
        description="Propietarios y arrendatarios de cada inmueble. Quedan pendientes hasta que confirmen sus datos."
        actions={
          <Suspense>
            <CensusToolbarLoader />
          </Suspense>
        }
      />
      <Suspense>
        <CensusFilters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <CensusResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CensusToolbarLoader() {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.census);
  return <CensusToolbar scheme={tenant.locationScheme} />;
}

async function CensusResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const [result, { tenant }] = await Promise.all([
    listCensus(censusListQuerySchema.parse(firstValues(params))),
    requireTenantCapability(...VIEW_OR_MANAGE.census),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <CensusTable occupants={result.items} scheme={tenant.locationScheme} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.census, params, page)}
      />
    </div>
  );
}
