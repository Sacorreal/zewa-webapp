import { z } from "zod";

/** Espejo de zewa-api (`member-signatures/signature-file.ts`): PNG de hasta 1 MB, validado allá por su contenido real. */
export const SIGNATURE_MAX_BYTES = 1024 * 1024;
export const SIGNATURE_CONTENT_TYPE = "image/png";
export const SIGNATURE_ACCEPT_ATTRIBUTE = ".png,image/png";

/** Validación de cortesía de la imagen de la firma. */
export const signatureFileField = z
  .instanceof(File, { message: "Elige la imagen PNG de tu firma." })
  .refine((file) => file.size > 0, "La imagen de la firma está vacía.")
  .refine((file) => file.size <= SIGNATURE_MAX_BYTES, "La imagen de la firma no puede superar 1 MB.")
  .refine((file) => file.type === SIGNATURE_CONTENT_TYPE, "La firma debe ser una imagen PNG.");
