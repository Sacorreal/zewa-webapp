"use client";

import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { lowerLabel } from "../content/unit-location";
import { useTenantStructure } from "../hooks/use-tenant-structure.hooks";
import type { UnitSection, UnitSelection } from "../types/structure.types";

interface PropertyUnitSelectProps {
  value: UnitSelection | null;
  onChange: (value: UnitSelection | null) => void;
  disabled?: boolean;
  /** Prefijo de los ids de los campos (varios selectores en una pantalla). */
  idPrefix?: string;
  error?: string;
}

interface SelectItemData {
  value: string;
  label: string;
}

/**
 * Unidad elegida de la estructura del conjunto, la única fuente de esos
 * valores. El componente la consulta por sí mismo, nombra los campos según el
 * esquema del conjunto (Torre/Apartamento, Manzana/Casa...) y, si el conjunto
 * no agrupa sus unidades, muestra un único selector.
 */
export function PropertyUnitSelect({ value, onChange, disabled, idPrefix = "unit", error }: PropertyUnitSelectProps) {
  const structure = useTenantStructure();
  const sectionId = `${idPrefix}-section`;
  const unitId = `${idPrefix}-unit`;

  if (structure.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    );
  }
  if (structure.isError) {
    return <p className="text-sm text-destructive">{structure.error.message}</p>;
  }

  const { scheme, sections } = structure.data;
  if (sections.length === 0) {
    return (
      <p className="text-sm text-warning-ink">
        La estructura del conjunto todavía no tiene unidades registradas. Solicítalas al equipo de ZEWA.
      </p>
    );
  }

  const unitLabel = scheme.unitLabel;
  const unitField = (section: UnitSection | undefined, placeholder: string, fieldError?: string) => (
    <FormField id={unitId} label={unitLabel} error={fieldError}>
      <ItemSelect
        id={unitId}
        error={fieldError}
        items={(section?.units ?? []).map(({ id, unit }) => ({ value: id, label: unit }))}
        value={value?.propertyId || null}
        disabled={disabled || !section}
        placeholder={placeholder}
        onChange={(propertyId) => section && onChange(selectionOf(section, propertyId))}
      />
    </FormField>
  );

  if (!scheme.sectionLabel) {
    return unitField(sections[0], `Elegir ${lowerLabel(unitLabel)}`, error);
  }

  const sectionLabel = scheme.sectionLabel;
  const current = sections.find(({ section }) => section === value?.section);

  /** Con una sola unidad queda elegida; si no, se guarda la agrupación mientras falta la unidad. */
  function chooseSection(name: string) {
    const next = sections.find(({ section }) => section === name);
    if (!next) return;
    onChange(
      next.units.length === 1
        ? selectionOf(next, next.units[0].id)
        : { propertyId: "", section: next.section, unit: "" },
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id={sectionId} label={sectionLabel} error={error}>
        <ItemSelect
          id={sectionId}
          error={error}
          items={sections.map(({ section }) => ({ value: section ?? "", label: section ?? "" }))}
          value={value?.section ?? null}
          disabled={disabled}
          placeholder={`Elegir ${lowerLabel(sectionLabel)}`}
          onChange={chooseSection}
        />
      </FormField>
      {unitField(
        current,
        current ? `Elegir ${lowerLabel(unitLabel)}` : `Primero elige: ${lowerLabel(sectionLabel)}`,
      )}
    </div>
  );
}

function ItemSelect({
  id,
  error,
  items,
  value,
  disabled,
  placeholder,
  onChange,
}: {
  id: string;
  error?: string;
  items: SelectItemData[];
  value: string | null;
  disabled?: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} disabled={disabled} onValueChange={(next) => next && onChange(next as string)}>
      <SelectTrigger {...fieldA11y(id, error)} className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function selectionOf(section: UnitSection, propertyId: string): UnitSelection | null {
  const unit = section.units.find(({ id }) => id === propertyId);
  return unit ? { propertyId: unit.id, section: section.section, unit: unit.unit } : null;
}

/** `true` cuando la unidad está elegida. */
export const isCompleteSelection = (value: UnitSelection | null): value is UnitSelection =>
  Boolean(value?.propertyId);
