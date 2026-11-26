"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OCCUPANCY_LABELS } from "../content/property-labels";
import { useChangeOccupancy } from "../hooks/use-property-mutations.hooks";
import { PROPERTY_OCCUPANCIES, type Property, type PropertyOccupancy } from "../types/property.types";

const UNSET = "UNSET";
const ITEMS = PROPERTY_OCCUPANCIES.map((value) => ({ value, label: OCCUPANCY_LABELS[value] }));

/**
 * Ocupación del inmueble. Con arrendatarios registrados zewa-api no permite
 * dejar de estar arrendado; el error se muestra como aviso.
 */
export function OccupancySelect({ property }: { property: Property }) {
  const change = useChangeOccupancy(property);
  const items = property.occupancy ? ITEMS : [{ value: UNSET, label: "Sin definir" }, ...ITEMS];

  return (
    <Select
      items={items}
      value={property.occupancy ?? UNSET}
      disabled={change.isPending}
      onValueChange={(value) => {
        if (value && value !== UNSET && value !== property.occupancy) {
          change.mutate(value as PropertyOccupancy);
        }
      }}
    >
      <SelectTrigger className="w-full sm:w-64" aria-label="Ocupación del inmueble">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} disabled={item.value === UNSET}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
