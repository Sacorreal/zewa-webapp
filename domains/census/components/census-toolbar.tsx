"use client";

import { ShieldCheck } from "lucide-react";
import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import {
  censusCsvColumns,
  describeCensusImport,
  PERSONAL_DATA_NOTICE,
} from "../content/census-import";
import { importCensus } from "../services/census.actions";
import { OccupantFormDialog } from "./occupant-form-dialog";

interface CensusToolbarProps {
  scheme: UnitLocationScheme;
  /** Con `census.manage`: alta de una persona eligiendo la unidad. */
  canManage: boolean;
}

/** Alta de una persona a la vez y carga masiva del censo. */
export function CensusToolbar({ scheme, canManage }: CensusToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {canManage && <OccupantFormDialog mode="census" />}
      <CsvImportDialog
        title="Cargar censo"
        description="Una fila por persona, vehículo o mascota de unidades ya creadas. Las personas que ya estén registradas se actualizan; los vehículos y mascotas del archivo reemplazan los de su unidad (las unidades sin filas de ese tipo no cambian)."
        action={importCensus}
        templateHref={`${TENANT_ROUTES.census}/plantilla`}
        columns={censusCsvColumns(scheme)}
        itemsLabel="registros"
        describeResult={describeCensusImport}
        notice={<PersonalDataNotice />}
      />
    </div>
  );
}

export function PersonalDataNotice() {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-subtle p-3 text-xs text-ink-soft">
      <ShieldCheck className="size-4 shrink-0 text-petrol" aria-hidden="true" />
      {PERSONAL_DATA_NOTICE}
    </p>
  );
}
