import { z } from "zod";

const PHONE_PATTERN = /^[0-9+()\s-]{7,30}$/;

/** Texto opcional: vacío se envía como "" y zewa-api lo guarda como `null`. */
export const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message);

export const optionalPhoneField = z
  .string()
  .trim()
  .refine((value) => value === "" || PHONE_PATTERN.test(value), "Ingresa un teléfono válido (7 a 30 dígitos).");

export const optionalEmailField = z
  .string()
  .trim()
  .toLowerCase()
  .refine((value) => value === "" || z.email().safeParse(value).success, "Ingresa un correo electrónico válido.");
