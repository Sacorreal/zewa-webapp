import { z } from "zod";
import { optionalEmailField, optionalPhoneField, optionalText } from "@/lib/validation/contact";
import { logoFileField } from "@/lib/validation/logo";

export const TENANT_PROFILE_LIMITS = { name: 150, address: 200, city: 100 } as const;

export const tenantProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre del conjunto es obligatorio.")
    .max(TENANT_PROFILE_LIMITS.name, `El nombre no puede superar ${TENANT_PROFILE_LIMITS.name} caracteres.`),
  address: optionalText(
    TENANT_PROFILE_LIMITS.address,
    `La dirección no puede superar ${TENANT_PROFILE_LIMITS.address} caracteres.`,
  ),
  city: optionalText(TENANT_PROFILE_LIMITS.city, `La ciudad no puede superar ${TENANT_PROFILE_LIMITS.city} caracteres.`),
  phone: optionalPhoneField,
  contactEmail: optionalEmailField,
  logo: logoFileField,
  removeLogo: z.boolean(),
});

export type TenantProfileInput = z.infer<typeof tenantProfileSchema>;

/** Campos de texto del perfil, en el orden en que viajan al API. */
export const TENANT_PROFILE_TEXT_FIELDS = ["name", "address", "city", "phone", "contactEmail"] as const;
