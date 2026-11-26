"use client";

import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CENSUS_CSV_COLUMNS } from "../content/census-import";
import { importCensus } from "../services/census.actions";

/** Carga masiva del censo; el alta manual se hace desde la ficha de cada inmueble. */
export function CensusToolbar() {
  return (
    <CsvImportDialog
      title="Cargar censo"
      description="Registra propietarios y arrendatarios de inmuebles ya creados. Una fila por persona e inmueble; si la persona ya está registrada, se actualizan sus datos."
      action={importCensus}
      templateHref={`${TENANT_ROUTES.census}/plantilla`}
      columns={CENSUS_CSV_COLUMNS}
      itemsLabel="registros"
    />
  );
}
