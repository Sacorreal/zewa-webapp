"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { CsvImportDialog } from "@/components/shared/csv-import-dialog";
import {
  describeStructure,
  formatUnitLocation,
  lowerLabel,
  pluralLabel,
  structureUnitCount,
} from "@/domains/property-structure/content/unit-location";
import type { UnitSelection, UnitStructure } from "@/domains/property-structure/types/structure.types";
import { clientStructureTemplateHref, structureCsvColumns } from "../../content/structure-import";
import { useRemoveStructureUnit } from "../../hooks/use-client-structure.hooks";
import { importClientStructure } from "../../services/clients.actions";

/**
 * Unidades del conjunto, nombradas según su esquema de ubicación: la única
 * fuente de los selectores de unidad. Solo el SUPERADMIN agrega unidades (CSV)
 * o retira las que no tienen personas ni poderes registrados.
 */
interface ClientStructurePanelProps {
  clientId: string;
  structure: UnitStructure;
  parkingsPerUnit: number;
}

export function ClientStructurePanel({ clientId, structure, parkingsPerUnit }: ClientStructurePanelProps) {
  const [removing, setRemoving] = useState<UnitSelection | null>(null);
  const { scheme, sections } = structure;
  const remove = useRemoveStructureUnit(clientId, scheme);
  const unitsPlural = lowerLabel(pluralLabel(scheme.unitLabel));

  function confirmRemoval() {
    if (!removing) return;
    remove.mutate(removing, { onSettled: () => setRemoving(null) });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {structureUnitCount(structure) === 0
            ? "Sin unidades registradas: el conjunto no puede gestionar inmuebles, censo ni poderes."
            : describeStructure(structure)}
        </p>
        <CsvImportDialog
          title="Cargar estructura"
          description="Agrega unidades y completa las existentes: la celda vacía conserva el dato y, si la fila trae parqueaderos, reemplazan los de la unidad."
          action={importClientStructure.bind(null, clientId)}
          templateHref={clientStructureTemplateHref(clientId)}
          columns={structureCsvColumns(scheme, parkingsPerUnit)}
          itemsLabel={unitsPlural}
        />
      </div>

      {sections.length > 0 && (
        <ul className="flex flex-col divide-y divide-line">
          {sections.map(({ section, units }) => {
            const heading = section === null ? null : `${scheme.sectionLabel} ${section}`;
            return (
              <li
                key={section ?? ""}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:gap-4"
              >
                {heading && <span className="w-32 shrink-0 text-sm font-medium text-navy">{heading}</span>}
                <ul className="flex flex-wrap gap-2" aria-label={heading ? `Unidades de ${heading}` : "Unidades"}>
                  {units.map(({ id, unit }) => (
                    <li
                      key={id}
                      className="flex items-center gap-1 rounded-full bg-subtle py-0.5 pr-1 pl-3 text-xs text-navy"
                    >
                      {unit}
                      <button
                        type="button"
                        className="rounded-full p-0.5 text-ink-soft hover:bg-line hover:text-destructive"
                        aria-label={`Retirar ${formatUnitLocation(scheme, { section, unit })}`}
                        onClick={() => setRemoving({ propertyId: id, section, unit })}
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmationDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={removing ? `¿Retirar ${formatUnitLocation(scheme, removing)}?` : ""}
        description="Solo se puede retirar si no tiene propietarios, arrendatarios ni poderes de asamblea registrados."
        confirmLabel="Retirar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={confirmRemoval}
      />
    </div>
  );
}
