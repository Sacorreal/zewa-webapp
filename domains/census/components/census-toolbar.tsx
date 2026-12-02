"use client";

import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { censusCsvColumns } from "../content/census-import";
import { importCensus } from "../services/census.actions";

/** Carga masiva del censo; el alta manual se hace desde la ficha de cada inmueble. */
export function CensusToolbar({ scheme }: { scheme: UnitLocationScheme }) {
  return (
    <CsvImportDialog
      title="Cargar censo"
      description="Registra propietarios y arrendatarios de inmuebles ya creados. Una fila por persona e inmueble; si la persona ya está registrada, se actualizan sus datos."
      action={importCensus}
      templateHref={`${TENANT_ROUTES.census}/plantilla`}
      columns={censusCsvColumns(scheme)}
      itemsLabel="registros"
    />
  );
}
