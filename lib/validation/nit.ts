import { z } from "zod";

/**
 * Validación de NIT colombiano para la UI (DV módulo 11 DIAN). Refleja la
 * regla de zewa-api (`src/utils/nit.ts`), que es la autoritativa. En la UI el
 * NIT se captura en dos campos (número y dígito de verificación) y viaja
 * combinado como `<número>-<dv>`, el formato que acepta zewa-api.
 */

const DIAN_WEIGHTS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
const NIT_BASE_PATTERN = /^\d{8,10}$/;
const CHECK_DIGIT_PATTERN = /^\d$/;
const PRESENTATION_CHARS = /[\s.,]/g;
const PARTS_SEPARATOR = "-";

export interface NitParts {
  base: string;
  checkDigit: string;
}

function checkDigitOf(base: string): number {
  const sum = [...base]
    .reverse()
    .reduce((total, digit, index) => total + Number(digit) * DIAN_WEIGHTS[index], 0);
  const remainder = sum % 11;
  return remainder > 1 ? 11 - remainder : remainder;
}

/** Separa un NIT `<número>-<dv>` en sus dos campos (sin guion, todo es el número). */
export function splitNit(value: string): NitParts {
  const separator = value.lastIndexOf(PARTS_SEPARATOR);
  if (separator === -1) return { base: value, checkDigit: "" };
  return { base: value.slice(0, separator), checkDigit: value.slice(separator + 1) };
}

/** Une los dos campos en el valor del formulario; vacío si ambos lo están. */
export function joinNit({ base, checkDigit }: NitParts): string {
  return base || checkDigit ? `${base}${PARTS_SEPARATOR}${checkDigit}` : "";
}

/** Mensaje de error, o `null` si el NIT (`<número>-<dv>`) es válido. */
export function nitError(raw: string): string | null {
  const { base, checkDigit } = splitNit(raw);
  const digits = base.replace(PRESENTATION_CHARS, "");
  if (!NIT_BASE_PATTERN.test(digits)) {
    return "El número del NIT debe tener entre 8 y 10 dígitos, sin el dígito de verificación.";
  }
  if (!CHECK_DIGIT_PATTERN.test(checkDigit)) {
    return "Ingresa el dígito de verificación (DV) del NIT.";
  }
  if (Number(checkDigit) !== checkDigitOf(digits)) {
    return "El dígito de verificación no corresponde al número del NIT.";
  }
  return null;
}

/** Campo zod de NIT con el mensaje de obligatoriedad propio de cada formulario. */
export function nitField(requiredMessage: string) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage)
    .superRefine((value, context) => {
      const error = nitError(value);
      if (error) context.addIssue({ code: "custom", message: error });
    });
}
