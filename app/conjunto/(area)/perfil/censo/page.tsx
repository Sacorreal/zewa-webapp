import type { Metadata } from "next";
import { CensusFilters } from "@/domains/census/components/census-filters";
import { CensusListing } from "@/domains/census/components/census-listing";
import { CensusTable } from "@/domains/census/components/census-table";
import { listCensus } from "@/domains/census/services/census.actions";
import { censusListQuerySchema } from "@/domains/census/validations/occupant.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";

export const metadata: Metadata = { title: "Censo" };

export default function CensusPage({ searchParams }: PageProps<"/conjunto/perfil/censo">) {
  return (
    <CensusListing
      searchParams={searchParams}
      route={TENANT_ROUTES.census}
      filters={<CensusFilters />}
      load={(params) => listCensus(censusListQuerySchema.parse(params))}
      table={(occupants, scheme) => <CensusTable occupants={occupants} scheme={scheme} />}
    />
  );
}
