"use client";

import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { PROPERTY_CSV_COLUMNS } from "../content/property-import";
import { importProperties } from "../services/properties.actions";
import { PropertyFormDialog } from "./property-form-dialog";

/** Alta manual y carga masiva de inmuebles. */
export function PropertiesToolbar() {
  return (
    <>
      <CsvImportDialog
        title="Cargar inmuebles"
        description="Crea o actualiza los inmuebles por torre y apartamento. Si ya existen, se actualiza su coeficiente."
        action={importProperties}
        templateHref={`${TENANT_ROUTES.properties}/plantilla`}
        columns={PROPERTY_CSV_COLUMNS}
        itemsLabel="inmuebles"
      />
      <PropertyFormDialog />
    </>
  );
}
