import { z } from "zod";
import type { FineBase, FineRule, FineStep, FineUnit } from "../types/fine-schedule.types";

/** Espejo de `FINE_TEXT_LIMITS` de zewa-api. */
export const FINE_LIMITS = {
  key: 60,
  name: 150,
  description: 2_000,
  basis: 500,
  justification: 5_000,
  rules: 100,
  modifiers: 30,
  steps: 20,
  maxOccurrence: 99,
  maxWindowMonths: 120,
  maxModifierPercent: 100,
} as const;

/** Misma forma que `normalizeRuleKey` del API: minúsculas, números y guiones. */
const RULE_KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Unidades válidas para cada base (espejo de `UNITS_BY_BASE`). */
export const UNITS_BY_BASE: Record<FineBase, readonly FineUnit[]> = {
  MONTHLY_FEE: ["INSTALLMENTS", "PERCENT"],
  FIXED_AMOUNT: ["PESOS"],
  MINIMUM_WAGE: ["MINIMUM_WAGES"],
};

/** Unidades válidas del tope reglamentario para cada base (espejo de `CAP_UNITS_BY_BASE`). */
export const CAP_UNITS_BY_BASE: Record<FineBase, readonly FineUnit[]> = {
  MONTHLY_FEE: ["INSTALLMENTS", "PERCENT", "PESOS"],
  FIXED_AMOUNT: ["PESOS"],
  MINIMUM_WAGE: ["MINIMUM_WAGES", "PESOS"],
};

const CAP_UNIT_MESSAGES: Record<FineBase, string> = {
  MONTHLY_FEE: "Con base en la cuota, el tope va en cuotas, porcentaje de la cuota o pesos.",
  FIXED_AMOUNT: "Con base en valor fijo, el tope va en pesos.",
  MINIMUM_WAGE: "Con base en SMMLV, el tope va en salarios mínimos o en pesos.",
};

const FINE_UNITS = ["INSTALLMENTS", "PERCENT", "PESOS", "MINIMUM_WAGES"] as const;

/** Clave técnica a partir de un texto («Ruido nocturno» → «ruido-nocturno»). */
export function toRuleKey(text: string): string {
  return (
    text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, FINE_LIMITS.key) || "regla"
  );
}

const citationSchema = z.object({
  documentLabel: z.string(),
  documentId: z.string(),
  documentName: z.string(),
  article: z.string().nullable(),
  numeral: z.string().nullable(),
  page: z.string().nullable(),
  excerpt: z.string(),
});

const optional = <T extends string>(values: readonly [T, ...T[]]) => z.union([z.enum(values), z.literal("")]);

const stepDraftSchema = z.object({
  fromOccurrence: z.string(),
  kind: z.enum(["MONEY", "MEASURE"]),
  value: z.string(),
  unit: optional(FINE_UNITS),
  measureDescription: z.string(),
  measureExecution: optional(["WITH_DURATION", "IMMEDIATE"]),
});

const modifierDraftSchema = z.object({
  key: z.string(),
  label: z.string(),
  kind: z.enum(["AGGRAVATING", "MITIGATING"]),
  percent: z.string(),
  citations: z.array(citationSchema),
});

/**
 * Regla en edición: los números van como texto (campos del formulario) y un
 * valor vacío es un dato por completar. El esquema valida lo mismo que el API
 * para cada regla y la convierte en el cuerpo de la confirmación.
 */
const ruleDraftObject = z.object({
  key: z.string().trim(),
  processType: z.enum(["IPA", "PSC"]),
  conductName: z.string().trim().max(FINE_LIMITS.name, `Máximo ${FINE_LIMITS.name} caracteres.`),
  conductDescription: z.string().trim().max(FINE_LIMITS.description, `Máximo ${FINE_LIMITS.description} caracteres.`),
  sanctionKind: z.enum(["PECUNIARY", "NON_PECUNIARY"]),
  base: optional(["MONTHLY_FEE", "FIXED_AMOUNT", "MINIMUM_WAGE"]),
  steps: z.array(stepDraftSchema).max(FINE_LIMITS.steps, `Máximo ${FINE_LIMITS.steps} escalones.`),
  hasRecidivism: z.boolean(),
  windowMonths: z.string(),
  recidivismSubject: optional(["UNIT", "OWNER", "RESPONDENT"]),
  recidivismScope: optional(["SAME_CONDUCT", "SAME_PROCESS_TYPE", "ANY_SANCTION"]),
  modifiers: z.array(modifierDraftSchema).max(FINE_LIMITS.modifiers, `Máximo ${FINE_LIMITS.modifiers} modificadores.`),
  hasCap: z.boolean(),
  capValue: z.string(),
  capUnit: optional(FINE_UNITS),
  roundingMode: optional(["NEAREST", "UP", "DOWN"]),
  roundingMultiple: z.enum(["1", "100", "1000"]),
  basis: z.string().trim().max(FINE_LIMITS.basis, `Máximo ${FINE_LIMITS.basis} caracteres.`),
  citations: z.array(citationSchema),
  conciliationRequirement: optional(["REQUIRED", "NOT_REQUIRED"]),
  onlyWithAffectedParty: z.boolean(),
  upToOccurrence: z.string(),
  conciliationCitations: z.array(citationSchema),
  origin: z.enum(["AGENT", "ADMINISTRATOR"]),
  /** Solo informativo: la regla propuesta no tenía ninguna cita válida. */
  unverified: z.boolean(),
});

export type FineRuleDraft = z.input<typeof ruleDraftObject>;
export type FineStepDraft = FineRuleDraft["steps"][number];
export type FineModifierDraft = FineRuleDraft["modifiers"][number];

type Issue = { path: (string | number)[]; message: string };

const parseNumber = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const number = Number(trimmed.replace(",", "."));
  return Number.isFinite(number) ? number : null;
};

const isWholeBetween = (value: number | null, min: number, max: number): value is number =>
  value !== null && Number.isInteger(value) && value >= min && value <= max;

function stepIssues(draft: FineRuleDraft): Issue[] {
  const issues: Issue[] = [];
  if (!draft.steps.length) issues.push({ path: ["steps"], message: "Define al menos un escalón." });
  const occurrences = draft.steps.map(({ fromOccurrence }) => parseNumber(fromOccurrence));
  draft.steps.forEach((step, index) => {
    const at = (field: string, message: string) => issues.push({ path: ["steps", index, field], message });
    const occurrence = occurrences[index];
    if (!isWholeBetween(occurrence, 1, FINE_LIMITS.maxOccurrence)) {
      at("fromOccurrence", `Ocurrencia entre 1 y ${FINE_LIMITS.maxOccurrence}.`);
    } else if (occurrences.indexOf(occurrence) !== index) {
      at("fromOccurrence", "Ya hay un escalón para esta ocurrencia.");
    }
    if (step.kind === "MEASURE") {
      if (draft.processType !== "PSC") at("kind", "Solo las conductas de convivencia admiten medidas no pecuniarias.");
      if (!step.measureDescription.trim()) at("measureDescription", "Describe la medida.");
      else if (step.measureDescription.trim().length > FINE_LIMITS.name) {
        at("measureDescription", `Máximo ${FINE_LIMITS.name} caracteres.`);
      }
      if (!step.measureExecution) at("measureExecution", "Indica cómo se cumple la medida.");
      return;
    }
    const value = parseNumber(step.value);
    if (value === null || value <= 0) at("value", "Escribe un valor mayor que cero.");
    if (!step.unit) at("unit", "Elige la unidad.");
    else if (draft.base && !UNITS_BY_BASE[draft.base].includes(step.unit)) {
      at("unit", "La unidad no corresponde a la base.");
    }
  });
  const valid = occurrences.filter((value): value is number => value !== null);
  if (valid.length && Math.min(...valid) !== 1) {
    issues.push({ path: ["steps"], message: "La escala debe empezar en la primera ocurrencia." });
  }
  return issues;
}

function kindIssues(draft: FineRuleDraft): Issue[] {
  const monetary = draft.steps.filter(({ kind }) => kind === "MONEY");
  // Una sanción no pecuniaria no lleva base ni modificadores: la conversión los descarta.
  if (draft.sanctionKind === "NON_PECUNIARY") {
    return monetary.length
      ? [{ path: ["steps"], message: "Una sanción no pecuniaria solo lleva medidas, sin valores en dinero." }]
      : [];
  }
  const issues: Issue[] = [];
  if (!draft.base) issues.push({ path: ["base"], message: "Indica la base del cálculo." });
  if (!monetary.length) {
    issues.push({ path: ["steps"], message: "Una sanción pecuniaria necesita al menos un valor en dinero." });
  }
  return issues;
}

function recidivismIssues(draft: FineRuleDraft): Issue[] {
  if (!draft.hasRecidivism) {
    return draft.steps.length > 1
      ? [{ path: ["hasRecidivism"], message: "La escala por reincidencia necesita la ventana, el sujeto y el alcance." }]
      : [];
  }
  const issues: Issue[] = [];
  if (!isWholeBetween(parseNumber(draft.windowMonths), 1, FINE_LIMITS.maxWindowMonths)) {
    issues.push({ path: ["windowMonths"], message: `Meses entre 1 y ${FINE_LIMITS.maxWindowMonths}.` });
  }
  if (!draft.recidivismSubject) issues.push({ path: ["recidivismSubject"], message: "Elige el sujeto." });
  else if (draft.recidivismSubject === "RESPONDENT" && draft.processType !== "PSC") {
    issues.push({ path: ["recidivismSubject"], message: "El responsable solo aplica a conductas de convivencia." });
  }
  if (!draft.recidivismScope) issues.push({ path: ["recidivismScope"], message: "Elige qué cuenta como antecedente." });
  return issues;
}

function modifierIssues(draft: FineRuleDraft): Issue[] {
  const issues: Issue[] = [];
  const keys = draft.modifiers.map(({ key, label }) => key || toRuleKey(label));
  draft.modifiers.forEach((modifier, index) => {
    const at = (field: string, message: string) => issues.push({ path: ["modifiers", index, field], message });
    if (!modifier.label.trim()) at("label", "Nombra la circunstancia.");
    const percent = parseNumber(modifier.percent);
    if (percent === null || percent <= 0 || percent > FINE_LIMITS.maxModifierPercent) {
      at("percent", `Porcentaje entre 0 y ${FINE_LIMITS.maxModifierPercent}.`);
    }
    if (keys.indexOf(keys[index]) !== index) at("label", "Ya hay una circunstancia con este nombre.");
  });
  return issues;
}

function conciliationIssues(draft: FineRuleDraft): Issue[] {
  if (draft.processType !== "PSC") return [];
  if (!draft.conciliationRequirement) {
    return [{ path: ["conciliationRequirement"], message: "Indica si el reglamento exige la conciliación previa." }];
  }
  if (draft.conciliationRequirement === "NOT_REQUIRED") return [];
  const upTo = draft.upToOccurrence.trim();
  if (upTo && !isWholeBetween(parseNumber(upTo), 1, FINE_LIMITS.maxOccurrence)) {
    return [{ path: ["upToOccurrence"], message: `Ocurrencia entre 1 y ${FINE_LIMITS.maxOccurrence}.` }];
  }
  if (draft.origin === "AGENT" && !draft.conciliationCitations.length) {
    return [
      {
        path: ["conciliationRequirement"],
        message: "La exigencia no tiene cita válida: asume la regla como propia o cámbiala.",
      },
    ];
  }
  return [];
}

function ruleIssues(draft: FineRuleDraft): Issue[] {
  const issues: Issue[] = [];
  if (!RULE_KEY.test(draft.key) || draft.key.length > FINE_LIMITS.key) {
    issues.push({ path: ["key"], message: "La clave usa minúsculas, números y guiones (p. ej. «ruido-nocturno»)." });
  }
  if (draft.processType === "PSC") {
    if (!draft.conductName) issues.push({ path: ["conductName"], message: "Nombra la conducta." });
    if (!draft.conductDescription) issues.push({ path: ["conductDescription"], message: "Describe la conducta." });
  }
  if (draft.sanctionKind === "PECUNIARY" && draft.hasCap) {
    const value = parseNumber(draft.capValue);
    if (value === null || value <= 0) issues.push({ path: ["capValue"], message: "Escribe el tope." });
    if (!draft.capUnit) issues.push({ path: ["capUnit"], message: "Elige la unidad del tope." });
    else if (draft.base && !CAP_UNITS_BY_BASE[draft.base].includes(draft.capUnit)) {
      issues.push({ path: ["capUnit"], message: CAP_UNIT_MESSAGES[draft.base] });
    }
  }
  if (draft.origin === "AGENT" && !draft.citations.length) {
    issues.push({
      path: ["origin"],
      message: "La regla no tiene cita válida a los documentos: asúmela como propia o elimínala.",
    });
  }
  return [
    ...issues,
    ...stepIssues(draft),
    ...kindIssues(draft),
    ...recidivismIssues(draft),
    ...(draft.sanctionKind === "PECUNIARY" ? modifierIssues(draft) : []),
    ...conciliationIssues(draft),
  ];
}

function toStep(step: FineStepDraft): FineStep {
  const fromOccurrence = Number(step.fromOccurrence);
  return step.kind === "MEASURE"
    ? {
        fromOccurrence,
        measure: {
          description: step.measureDescription.trim(),
          execution: step.measureExecution as "WITH_DURATION" | "IMMEDIATE",
        },
      }
    : { fromOccurrence, value: parseNumber(step.value)!, unit: step.unit as FineUnit };
}

/** Borrador válido → regla del cuerpo de la confirmación. */
function toRule(draft: z.output<typeof ruleDraftObject>): FineRule {
  const psc = draft.processType === "PSC";
  const pecuniary = draft.sanctionKind === "PECUNIARY";
  const upToOccurrence = parseNumber(draft.upToOccurrence);
  const required = draft.conciliationRequirement === "REQUIRED";
  return {
    key: draft.key,
    processType: draft.processType,
    conduct: psc ? { name: draft.conductName, description: draft.conductDescription } : null,
    sanctionKind: draft.sanctionKind,
    base: pecuniary ? (draft.base as FineBase) : null,
    steps: draft.steps.map(toStep),
    recidivism: draft.hasRecidivism
      ? {
          windowMonths: Number(draft.windowMonths),
          subject: draft.recidivismSubject as NonNullable<FineRule["recidivism"]>["subject"],
          scope: draft.recidivismScope as NonNullable<FineRule["recidivism"]>["scope"],
        }
      : null,
    modifiers: pecuniary
      ? draft.modifiers.map((modifier) => ({
          key: modifier.key || toRuleKey(modifier.label),
          label: modifier.label.trim(),
          kind: modifier.kind,
          percent: parseNumber(modifier.percent)!,
          citations: modifier.citations,
        }))
      : [],
    cap: pecuniary && draft.hasCap ? { value: parseNumber(draft.capValue)!, unit: draft.capUnit as FineUnit } : null,
    rounding:
      pecuniary && draft.roundingMode
      ? { mode: draft.roundingMode, multiple: Number(draft.roundingMultiple) as 1 | 100 | 1000 }
      : null,
    basis: draft.basis || null,
    citations: draft.citations,
    conciliation: psc
      ? {
          requirement: draft.conciliationRequirement as "REQUIRED" | "NOT_REQUIRED",
          conditions: {
            onlyWithAffectedParty: required && draft.onlyWithAffectedParty,
            upToOccurrence: required ? upToOccurrence : null,
          },
          citations: draft.conciliationCitations,
        }
      : null,
    origin: draft.origin,
  };
}

export const fineRuleDraftSchema = ruleDraftObject
  .superRefine((draft, context) => {
    for (const issue of ruleIssues(draft)) context.addIssue({ code: "custom", ...issue });
  })
  .transform(toRule);

/** Primer error de cada regla (para la lista del editor). */
export function ruleDraftErrors(draft: FineRuleDraft): string[] {
  const result = fineRuleDraftSchema.safeParse(draft);
  return result.success ? [] : [...new Set(result.error.issues.map(({ message }) => message))];
}

export const confirmFineScheduleSchema = z
  .object({
    assemblyId: z.uuid().optional(),
    proposalId: z.uuid().optional(),
    rules: z
      .array(fineRuleDraftSchema)
      .min(1, "La tabla debe tener al menos una regla.")
      .max(FINE_LIMITS.rules, `Máximo ${FINE_LIMITS.rules} reglas.`),
    justification: z
      .string()
      .trim()
      .max(FINE_LIMITS.justification, `Máximo ${FINE_LIMITS.justification} caracteres.`)
      .optional(),
  })
  .superRefine(({ rules }, context) => {
    const keys = rules.map(({ key }) => key);
    const repeated = keys.filter((key, index) => keys.indexOf(key) !== index);
    if (repeated.length) {
      context.addIssue({ code: "custom", path: ["rules"], message: `Claves de regla repetidas: ${[...new Set(repeated)].join(", ")}.` });
    }
    if (rules.filter(({ processType }) => processType === "IPA").length > 1) {
      context.addIssue({ code: "custom", path: ["rules"], message: "La tabla admite una sola regla IPA." });
    }
  });

export type ConfirmFineScheduleInput = z.input<typeof confirmFineScheduleSchema>;

export const fineIdSchema = z.uuid("El identificador no es válido.");
