import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { optionalText } from "@/lib/validation/contact";
import {
  PET_KINDS,
  VEHICLE_KINDS,
  VEHICLE_KINDS_WITHOUT_PLATE,
} from "../types/unit-records.types";

/** Límites y reglas espejo de zewa-api (`VEHICLE_LIMITS`, `PET_LIMITS`). */
export const VEHICLE_LIMITS = { brand: 50, model: 50, color: 30 } as const;
export const PET_LIMITS = { breed: 60, name: 60, maxQuantity: 50 } as const;
const PLATE_PATTERN = /^[A-Z0-9]{4,10}$/;
const PLATE_MESSAGE = "Indica la placa: de 4 a 10 letras o números (obligatoria para carros, motos y camionetas).";
const QUANTITY_MESSAGE = `La cantidad debe ser un número entero entre 1 y ${PET_LIMITS.maxQuantity}.`;
const SEARCH_MAX_LENGTH = 100;

/** `abc-123` → `ABC123`, como zewa-api. */
const normalizePlate = (value: string) => value.replace(/[\s.-]/g, "").toUpperCase();

export const vehicleSchema = z
  .object({
    kind: z.enum(VEHICLE_KINDS, "Elige la clase de vehículo."),
    brand: optionalText(VEHICLE_LIMITS.brand, `La marca no puede superar ${VEHICLE_LIMITS.brand} caracteres.`),
    model: optionalText(VEHICLE_LIMITS.model, `El modelo no puede superar ${VEHICLE_LIMITS.model} caracteres.`),
    color: optionalText(VEHICLE_LIMITS.color, `El color no puede superar ${VEHICLE_LIMITS.color} caracteres.`),
    plate: z.string().transform(normalizePlate),
  })
  .refine(
    ({ kind, plate }) =>
      plate === "" ? VEHICLE_KINDS_WITHOUT_PLATE.includes(kind) : PLATE_PATTERN.test(plate),
    { message: PLATE_MESSAGE, path: ["plate"] },
  );

export const petSchema = z.object({
  kind: z.enum(PET_KINDS, "Elige el tipo de mascota."),
  breed: optionalText(PET_LIMITS.breed, `La raza no puede superar ${PET_LIMITS.breed} caracteres.`),
  name: optionalText(PET_LIMITS.name, `El nombre no puede superar ${PET_LIMITS.name} caracteres.`),
  /** Texto del formulario o número (la Server Action vuelve a validar lo ya validado); vacío = 1. */
  quantity: z
    .union([z.string(), z.number()])
    .transform((value) => (typeof value === "number" ? value : value.trim() === "" ? 1 : Number(value)))
    .pipe(z.number(QUANTITY_MESSAGE).int(QUANTITY_MESSAGE).min(1, QUANTITY_MESSAGE).max(PET_LIMITS.maxQuantity, QUANTITY_MESSAGE)),
});

export type VehicleFormValues = z.input<typeof vehicleSchema>;
export type VehicleInput = z.output<typeof vehicleSchema>;
export type PetFormValues = z.input<typeof petSchema>;
export type PetInput = z.output<typeof petSchema>;

/** Al API: lo vacío viaja como `null`. */
const orNull = (value: string) => value || null;

export const toVehiclePayload = ({ kind, brand, model, color, plate }: VehicleInput) => ({
  kind,
  brand: orNull(brand),
  model: orNull(model),
  color: orNull(color),
  plate: orNull(plate),
});

export const toPetPayload = ({ kind, breed, name, quantity }: PetInput) => ({
  kind,
  breed: orNull(breed),
  name: orNull(name),
  quantity,
});

export const unitRecordIdSchema = z.uuid();

const searchField = z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined);

export const vehicleListQuerySchema = z.object({
  search: searchField,
  kind: z.enum(VEHICLE_KINDS).optional().catch(undefined),
  ...paginationQueryShape(),
});

export const petListQuerySchema = z.object({
  search: searchField,
  kind: z.enum(PET_KINDS).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type VehicleListQuery = z.infer<typeof vehicleListQuerySchema>;
export type PetListQuery = z.infer<typeof petListQuerySchema>;
