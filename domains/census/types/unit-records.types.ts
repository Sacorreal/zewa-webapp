import type { PropertyReference } from "@/domains/properties/types/property.types";
import type { Paginated } from "@/lib/api/paginated";

export const VEHICLE_KINDS = ["CAR", "MOTORCYCLE", "PICKUP_VAN", "BICYCLE", "OTHER"] as const;
export type VehicleKind = (typeof VEHICLE_KINDS)[number];

/** Clases que circulan sin placa (espejo de zewa-api). */
export const VEHICLE_KINDS_WITHOUT_PLATE: readonly VehicleKind[] = ["BICYCLE", "OTHER"];

export const PET_KINDS = ["DOG", "CAT", "BIRD", "FISH", "OTHER"] as const;
export type PetKind = (typeof PET_KINDS)[number];

/** Vehículo de una unidad (censo). */
export interface Vehicle {
  id: string;
  kind: VehicleKind;
  brand: string | null;
  model: string | null;
  color: string | null;
  plate: string | null;
  property: PropertyReference;
}

/** Mascota (o grupo de la misma clase) de una unidad (censo). */
export interface Pet {
  id: string;
  kind: PetKind;
  breed: string | null;
  name: string | null;
  quantity: number;
  property: PropertyReference;
}

export type VehicleList = Paginated<Vehicle>;
export type PetList = Paginated<Pet>;
