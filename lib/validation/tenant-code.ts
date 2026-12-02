import { z } from "zod";

/**
 * Sigla del conjunto (NDP) que encabeza el código de sus procesos. Refleja la
 * regla de zewa-api (`src/utils/tenant-code.ts`), que es la autoritativa.
 */
export const TENANT_CODE_MAX_LENGTH = 10;

export const tenantCodeField = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, "La sigla del conjunto es obligatoria.")
  .regex(
    /^[A-Z0-9]{2,10}$/,
    "La sigla debe tener entre 2 y 10 letras o números, sin espacios ni símbolos.",
  );
