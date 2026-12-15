import { Car, PawPrint } from "lucide-react";
import Link from "next/link";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { PropertyReference } from "@/domains/properties/types/property.types";
import { propertyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import {
  PET_KIND_LABELS,
  VEHICLE_KIND_LABELS,
  petDetails,
  petName,
  vehicleDescription,
} from "../../content/unit-record-labels";
import type { Pet, Vehicle } from "../../types/unit-records.types";

const EMPTY_HINT = "Ajusta los filtros, carga el censo desde un CSV o regístralos desde la ficha de cada inmueble.";

function PropertyCell({ property, scheme }: { property: PropertyReference; scheme: UnitLocationScheme }) {
  return (
    <TableCell className="px-4">
      <Link href={propertyRoute(property.id)} className="text-navy hover:text-petrol">
        {formatUnitLocation(scheme, property)}
      </Link>
    </TableCell>
  );
}

const VEHICLE_COLUMNS = ["Placa", "Clase", "Descripción", "Inmueble"] as const;

export function VehiclesTable({ vehicles, scheme }: { vehicles: Vehicle[]; scheme: UnitLocationScheme }) {
  if (vehicles.length === 0) {
    return <EmptyState icon={Car} title="No hay vehículos que coincidan" description={EMPTY_HINT} />;
  }
  return (
    <TableCard columns={VEHICLE_COLUMNS}>
      {vehicles.map((vehicle) => (
        <TableRow key={vehicle.id}>
          <TableCell className="px-4 font-mono font-medium tracking-wider text-navy">{vehicle.plate ?? "—"}</TableCell>
          <TableCell className="px-4">{VEHICLE_KIND_LABELS[vehicle.kind]}</TableCell>
          <TableCell className="max-w-64 truncate px-4">{vehicleDescription(vehicle)}</TableCell>
          <PropertyCell property={vehicle.property} scheme={scheme} />
        </TableRow>
      ))}
    </TableCard>
  );
}

const PET_COLUMNS = ["Nombre", "Tipo", "Raza y cantidad", "Inmueble"] as const;

export function PetsTable({ pets, scheme }: { pets: Pet[]; scheme: UnitLocationScheme }) {
  if (pets.length === 0) {
    return <EmptyState icon={PawPrint} title="No hay mascotas que coincidan" description={EMPTY_HINT} />;
  }
  return (
    <TableCard columns={PET_COLUMNS}>
      {pets.map((pet) => (
        <TableRow key={pet.id}>
          <TableCell className="max-w-56 truncate px-4 font-medium text-navy">{petName(pet)}</TableCell>
          <TableCell className="px-4">{PET_KIND_LABELS[pet.kind]}</TableCell>
          <TableCell className="max-w-64 truncate px-4">{petDetails(pet)}</TableCell>
          <PropertyCell property={pet.property} scheme={scheme} />
        </TableRow>
      ))}
    </TableCard>
  );
}
