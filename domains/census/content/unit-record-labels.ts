import type { Pet, PetKind, Vehicle, VehicleKind } from "../types/unit-records.types";

export const VEHICLE_KIND_LABELS: Record<VehicleKind, string> = {
  CAR: "Carro",
  MOTORCYCLE: "Moto",
  PICKUP_VAN: "Camioneta",
  BICYCLE: "Bicicleta",
  OTHER: "Otro",
};

export const PET_KIND_LABELS: Record<PetKind, string> = {
  DOG: "Perro",
  CAT: "Gato",
  BIRD: "Ave",
  FISH: "Pez",
  OTHER: "Otro",
};

/** «Mazda 2022 · Rojo». */
export const vehicleDescription = ({ brand, model, color }: Pick<Vehicle, "brand" | "model" | "color">) =>
  [[brand, model].filter(Boolean).join(" "), color].filter(Boolean).join(" · ") || "Sin descripción";

/** «Toby» o, sin nombre, la clase («3 peces» se arma con `petQuantity`). */
export const petName = ({ name, kind }: Pick<Pet, "name" | "kind">) => name ?? PET_KIND_LABELS[kind];

/** «Criollo · 3 en total» o solo la raza. */
export const petDetails = ({ breed, quantity }: Pick<Pet, "breed" | "quantity">) =>
  [breed, quantity > 1 ? `${quantity} en total` : null].filter(Boolean).join(" · ") || "—";
