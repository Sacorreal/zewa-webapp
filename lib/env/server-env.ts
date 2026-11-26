import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  API_URL: z.url({ error: "API_URL debe ser la URL base de zewa-api." }),
  SITE_URL: z.url({ error: "SITE_URL debe ser la URL pública del frontend (p. ej. https://zewa.co)." }),
});

export const serverEnv = serverEnvSchema.parse({
  API_URL: process.env.API_URL,
  SITE_URL: process.env.SITE_URL,
});
