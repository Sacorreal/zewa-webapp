import { Suspense } from "react";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { Paginated } from "@/lib/api/paginated";
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

interface CensusListingProps<T> {
  searchParams: Promise<SearchParams>;
  /** Ruta del listado, para la paginación. */
  route: string;
  filters: React.ReactNode;
  /** Lee la página con los filtros de la URL (cada listado valida los suyos). */
  load: (params: Record<string, string | undefined>) => Promise<Paginated<T>>;
  table: (items: T[], scheme: UnitLocationScheme) => React.ReactNode;
}

/** Listado paginado del censo (personas, vehículos o mascotas) con sus filtros en la URL. */
export function CensusListing<T>({ filters, ...results }: CensusListingProps<T>) {
  return (
    <>
      <Suspense>{filters}</Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <CensusListingResults {...results} />
      </Suspense>
    </>
  );
}

async function CensusListingResults<T>({
  searchParams,
  route,
  load,
  table,
}: Omit<CensusListingProps<T>, "filters">) {
  const params = await searchParams;
  const [result, { tenant }] = await Promise.all([
    load(firstValues(params)),
    requireTenantCapability(...VIEW_OR_MANAGE.census),
  ]);

  return (
    <div className="flex flex-col gap-4">
      {table(result.items, tenant.locationScheme)}
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(route, params, page)}
      />
    </div>
  );
}
