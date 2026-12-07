import { z } from "zod";

export const LOGO_MAX_BYTES = 5 * 1024 * 1024;
/** Solo PNG: se ve en todos los clientes de correo y lo acepta el generador de PDF de zewa-api. */
export const LOGO_CONTENT_TYPE = "image/png";
export const LOGO_ACCEPT_ATTRIBUTE = ".png,image/png";

/** Logo opcional del conjunto: validación de cortesía; zewa-api revisa el contenido real. */
export const logoFileField = z
  .instanceof(File)
  .refine((file) => file.size <= LOGO_MAX_BYTES, "El logo no puede superar 5 MB.")
  .refine((file) => file.type === LOGO_CONTENT_TYPE, "El logo debe ser una imagen PNG.")
  .optional();
