import type { Metadata } from "next";
import { CensusListing } from "@/domains/census/components/census-listing";
import { VehicleFilters } from "@/domains/census/components/unit-records/unit-record-filters";
import { VehiclesTable } from "@/domains/census/components/unit-records/unit-record-tables";
import { listVehicles } from "@/domains/census/services/unit-records.actions";
import { vehicleListQuerySchema } from "@/domains/census/validations/unit-records.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";

export const metadata: Metadata = { title: "Vehículos del censo" };

export default function CensusVehiclesPage({ searchParams }: PageProps<"/conjunto/perfil/censo/vehiculos">) {
  return (
    <CensusListing
      searchParams={searchParams}
      route={TENANT_ROUTES.censusVehicles}
      filters={<VehicleFilters />}
      load={(params) => listVehicles(vehicleListQuerySchema.parse(params))}
      table={(vehicles, scheme) => <VehiclesTable vehicles={vehicles} scheme={scheme} />}
    />
  );
}
