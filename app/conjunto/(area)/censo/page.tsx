import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { CensusFilters } from "@/domains/census/components/census-filters";
import { CensusTable } from "@/domains/census/components/census-table";
import { CensusToolbar } from "@/domains/census/components/census-toolbar";
import { listCensus } from "@/domains/census/services/census.actions";
import { censusListQuerySchema } from "@/domains/census/validations/occupant.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Censo" };

export default function CensusPage({ searchParams }: PageProps<"/conjunto/censo">) {
  return (
    <>
      <PageHeader
        eyebrow="Copropiedad"
        title="Censo"
        description="Propietarios y arrendatarios de cada inmueble. Quedan pendientes hasta que confirmen sus datos."
        actions={<CensusToolbar />}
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

async function CensusResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const result = await listCensus(censusListQuerySchema.parse(firstValues(params)));

  return (
    <div className="flex flex-col gap-4">
      <CensusTable occupants={result.items} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.census, params, page)}
      />
    </div>
  );
}
