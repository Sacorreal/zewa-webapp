import { z } from "zod";
import { csvColumnKey } from "@/domains/property-structure/content/unit-location";

/**
 * Esquema de ubicación de las unidades. Refleja las reglas de zewa-api
 * (`src/modules/tenants/unit-location-scheme.ts`), que son las autoritativas.
 */
export const UNIT_LOCATION_LABEL_LENGTH = { min: 2, max: 30 } as const;

const labelField = (level: "agrupación" | "unidad") =>
  z
    .string()
    .trim()
    .min(UNIT_LOCATION_LABEL_LENGTH.min, `El nombre de la ${level} debe tener al menos ${UNIT_LOCATION_LABEL_LENGTH.min} caracteres.`)
    .max(UNIT_LOCATION_LABEL_LENGTH.max, `El nombre de la ${level} no puede superar ${UNIT_LOCATION_LABEL_LENGTH.max} caracteres.`)
    .regex(/^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+)*$/u, `El nombre de la ${level} solo admite letras, números y espacios.`);

/** Valores del formulario: sin agrupación, `sectionLabel` se ignora. */
export const unitLocationSchemeSchema = z
  .object({
    grouped: z.boolean(),
    sectionLabel: z.string(),
    unitLabel: labelField("unidad"),
  })
  .superRefine((value, context) => {
    if (!value.grouped) return;
    const section = labelField("agrupación").safeParse(value.sectionLabel);
    if (!section.success) {
      context.addIssue({ code: "custom", path: ["sectionLabel"], message: section.error.issues[0].message });
      return;
    }
    if (csvColumnKey(section.data) === csvColumnKey(value.unitLabel)) {
      context.addIssue({
        code: "custom",
        path: ["sectionLabel"],
        message: "La agrupación y la unidad deben tener nombres distintos.",
      });
    }
  });

export type UnitLocationSchemeInput = z.infer<typeof unitLocationSchemeSchema>;
