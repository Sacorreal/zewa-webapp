import type { Metadata } from "next";
import { CensusListing } from "@/domains/census/components/census-listing";
import { PetFilters } from "@/domains/census/components/unit-records/unit-record-filters";
import { PetsTable } from "@/domains/census/components/unit-records/unit-record-tables";
import { listPets } from "@/domains/census/services/unit-records.actions";
import { petListQuerySchema } from "@/domains/census/validations/unit-records.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";

export const metadata: Metadata = { title: "Mascotas del censo" };

export default function CensusPetsPage({ searchParams }: PageProps<"/conjunto/perfil/censo/mascotas">) {
  return (
    <CensusListing
      searchParams={searchParams}
      route={TENANT_ROUTES.censusPets}
      filters={<PetFilters />}
      load={(params) => listPets(petListQuerySchema.parse(params))}
      table={(pets, scheme) => <PetsTable pets={pets} scheme={scheme} />}
    />
  );
}
