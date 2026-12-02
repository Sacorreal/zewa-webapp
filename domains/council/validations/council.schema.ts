import { z } from "zod";
import { optionalEmailField } from "@/lib/validation/contact";
import { COUNCIL_ROLES } from "../types/council.types";

export const councilIdSchema = z.uuid();

export const councilRoleSchema = z.enum(COUNCIL_ROLES, {
  message: "Elige el rol en el consejo.",
});

/** Fin del periodo para el que lo eligió la asamblea (opcional; vacío = sin fecha). */
const termEndsOnField = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha no válida.")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const appointCouncilMemberSchema = z.object({
  occupantId: z.uuid({ message: "Elige al propietario." }),
  role: councilRoleSchema,
  termEndsOn: termEndsOnField,
});
export type AppointCouncilMemberInput = z.output<typeof appointCouncilMemberSchema>;

export const changeCouncilRoleSchema = z.object({ role: councilRoleSchema });
export type ChangeCouncilRoleInput = z.infer<typeof changeCouncilRoleSchema>;

export const councilAnswerSchema = z.object({
  token: z.string().min(1).max(128),
  answer: z.enum(["accept", "decline"]),
});
export type CouncilAnswerInput = z.infer<typeof councilAnswerSchema>;

/** Correo colectivo del consejo; vacío lo quita. */
export const councilSettingsSchema = z.object({ notificationEmail: optionalEmailField });
export type CouncilSettingsInput = z.output<typeof councilSettingsSchema>;
