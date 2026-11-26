import { z } from "zod";

export const LOGO_MAX_BYTES = 5 * 1024 * 1024;
export const LOGO_ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const LOGO_ACCEPT_ATTRIBUTE = ".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp";

/** Logo opcional del conjunto: validación de cortesía; zewa-api revisa el contenido real. */
export const logoFileField = z
  .instanceof(File)
  .refine((file) => file.size <= LOGO_MAX_BYTES, "El logo no puede superar 5 MB.")
  .refine(
    (file) => (LOGO_ACCEPTED_TYPES as readonly string[]).includes(file.type),
    "El logo debe ser una imagen PNG, JPG o WEBP.",
  )
  .optional();
