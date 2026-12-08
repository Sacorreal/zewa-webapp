"use client";

import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { propertyCsvColumns } from "../content/property-import";
import { importProperties } from "../services/properties.actions";

/**
 * Carga masiva de la expensa común (el coeficiente se registra en la ficha
 * de cada inmueble). Los inmuebles (unidades de la estructura) los crea la
 * estructura del conjunto que registra ZEWA; aquí no se crean ni se retiran.
 */
export function PropertiesToolbar({ scheme }: { scheme: UnitLocationScheme }) {
  return (
    <CsvImportDialog
      title="Cargar expensas comunes"
      description="Registra o actualiza la expensa común mensual de cada inmueble. Cada unidad debe estar en la estructura del conjunto."
      action={importProperties}
      templateHref={`${TENANT_ROUTES.properties}/plantilla`}
      columns={propertyCsvColumns(scheme)}
      itemsLabel="inmuebles"
    />
  );
}
