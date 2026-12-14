import { z } from "zod";
import { optionalPhoneField } from "@/lib/validation/contact";
import { newPasswordField, PASSWORD_MAX_LENGTH, setPasswordSchema } from "@/lib/validation/password";
import { signatureFileField } from "@/lib/validation/signature";

/** Único dato editable del perfil; vacío lo quita. */
export const memberContactSchema = z.object({ phone: optionalPhoneField });
export type MemberContactInput = z.infer<typeof memberContactSchema>;

const currentPasswordField = z
  .string()
  .min(1, "Ingresa tu contraseña actual.")
  .max(PASSWORD_MAX_LENGTH, "Ingresa tu contraseña actual.");

/** Formulario: actual + nueva con confirmación. */
export const changePasswordSchema = setPasswordSchema.and(z.object({ currentPassword: currentPasswordField }));
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/** Cuerpo de `POST /auth/me/password` (la confirmación se queda en el navegador). */
export const changePasswordRequestSchema = z.object({
  currentPassword: currentPasswordField,
  newPassword: newPasswordField,
});
export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;

export const memberSignatureSchema = z.object({ file: signatureFileField });
