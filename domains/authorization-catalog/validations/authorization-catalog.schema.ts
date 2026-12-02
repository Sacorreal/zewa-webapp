import { z } from "zod";

/** Espejo de `CAPABILITY_KEY_PATTERN` y `CAPABILITY_DOMAIN_PATTERN` del API. */
const KEY_PATTERN = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/;
const DOMAIN_PATTERN = /^[a-z][a-z0-9-]*$/;
const LIMITS = { key: 80, domain: 40, name: 120, description: 500, roleName: 80 } as const;

export const roleCodeSchema = z.string().regex(/^[A-Z_]{2,40}$/, "Rol desconocido.");
export const capabilityIdSchema = z.uuid("Capacidad desconocida.");

export const roleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Indica el nombre del rol.")
    .max(LIMITS.roleName, `Máximo ${LIMITS.roleName} caracteres.`),
  description: z.string().trim().max(LIMITS.description, `Máximo ${LIMITS.description} caracteres.`),
  isActive: z.boolean(),
});
export type RoleFormInput = z.infer<typeof roleFormSchema>;

export const roleCapabilitiesSchema = z.object({
  capabilityIds: z.array(capabilityIdSchema).max(500),
});

export const capabilityFormSchema = z.object({
  key: z
    .string()
    .trim()
    .toLowerCase()
    .max(LIMITS.key, `Máximo ${LIMITS.key} caracteres.`)
    .regex(KEY_PATTERN, "Usa segmentos en minúscula separados por punto (p. ej. «finanzas.reportes.view»)."),
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .max(LIMITS.domain, `Máximo ${LIMITS.domain} caracteres.`)
    .regex(DOMAIN_PATTERN, "Una palabra en minúscula (letras, números o guiones)."),
  name: z
    .string()
    .trim()
    .min(1, "Indica el nombre de la capacidad.")
    .max(LIMITS.name, `Máximo ${LIMITS.name} caracteres.`),
  description: z.string().trim().max(LIMITS.description, `Máximo ${LIMITS.description} caracteres.`),
});
export type CapabilityFormInput = z.infer<typeof capabilityFormSchema>;

export const capabilityQuerySchema = z.object({
  search: z.string().trim().max(LIMITS.key).optional().catch(undefined),
  domain: z.string().regex(DOMAIN_PATTERN).optional().catch(undefined),
});
export type CapabilityQuery = z.infer<typeof capabilityQuerySchema>;
