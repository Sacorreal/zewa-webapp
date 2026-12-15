"use server";

import { propertyIdSchema } from "@/domains/properties/validations/property.schema";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { Pet, PetList, Vehicle, VehicleList } from "../types/unit-records.types";
import {
  type PetListQuery,
  petSchema,
  toPetPayload,
  toVehiclePayload,
  unitRecordIdSchema,
  type VehicleListQuery,
  vehicleSchema,
} from "../validations/unit-records.schema";

/** Puente BFF de los vehículos y mascotas de las unidades (censo); el tenant lo resuelve zewa-api. */

const propertyPath = (propertyId: string, collection: "vehicles" | "pets") =>
  `/tenant/properties/${parseInput(propertyIdSchema, propertyId)}/${collection}`;
const recordPath = (collection: "vehicles" | "pets", id: string) =>
  `/tenant/${collection}/${parseInput(unitRecordIdSchema, id)}`;

const get = <T>(path: string, params?: object) =>
  tenantCall((config) => zewaApi.get<T>(path, { ...config, params }).then(({ data }) => data));

// ── Lecturas (Server Components) ──

export async function listVehicles(query: VehicleListQuery): Promise<VehicleList> {
  return get<VehicleList>("/tenant/census/vehicles", query);
}

export async function listPets(query: PetListQuery): Promise<PetList> {
  return get<PetList>("/tenant/census/pets", query);
}

export async function getPropertyVehicles(propertyId: string): Promise<Vehicle[]> {
  return get<Vehicle[]>(propertyPath(propertyId, "vehicles"));
}

export async function getPropertyPets(propertyId: string): Promise<Pet[]> {
  return get<Pet[]>(propertyPath(propertyId, "pets"));
}

// ── Escrituras ──

/** Alta (sin `id`) o edición de un registro; refresca las vistas del conjunto. */
async function save<T>(collection: "vehicles" | "pets", target: { propertyId: string } | { id: string }, body: object) {
  const saved = await tenantCall((config) =>
    ("id" in target
      ? zewaApi.patch<T>(recordPath(collection, target.id), body, config)
      : zewaApi.post<T>(propertyPath(target.propertyId, collection), body, config)
    ).then(({ data }) => data),
  );
  refreshTenantViews();
  return saved;
}

async function remove(collection: "vehicles" | "pets", id: string): Promise<null> {
  await tenantCall((config) => zewaApi.delete(recordPath(collection, id), config));
  refreshTenantViews();
  return null;
}

export async function addVehicle(propertyId: string, input: unknown): Promise<ActionResult<Vehicle>> {
  return runAction(() => save<Vehicle>("vehicles", { propertyId }, toVehiclePayload(parseInput(vehicleSchema, input))));
}

export async function updateVehicle(id: string, input: unknown): Promise<ActionResult<Vehicle>> {
  return runAction(() => save<Vehicle>("vehicles", { id }, toVehiclePayload(parseInput(vehicleSchema, input))));
}

export async function removeVehicle(id: string): Promise<ActionResult<null>> {
  return runAction(() => remove("vehicles", id));
}

export async function addPet(propertyId: string, input: unknown): Promise<ActionResult<Pet>> {
  return runAction(() => save<Pet>("pets", { propertyId }, toPetPayload(parseInput(petSchema, input))));
}

export async function updatePet(id: string, input: unknown): Promise<ActionResult<Pet>> {
  return runAction(() => save<Pet>("pets", { id }, toPetPayload(parseInput(petSchema, input))));
}

export async function removePet(id: string): Promise<ActionResult<null>> {
  return runAction(() => remove("pets", id));
}
