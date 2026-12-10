import type { FineProcessType, FineRule, ProposedFineRule, RoundingMultiple } from "../types/fine-schedule.types";
import type { FineRuleDraft, FineStepDraft } from "../validations/fine-schedule.schema";

/**
 * Conversiones a la regla en edición (`FineRuleDraft`), la forma común con la
 * que se muestran y editan las reglas propuestas, confirmadas y nuevas.
 */

const text = (value: number | null | undefined): string => (value == null ? "" : String(value));

const multipleText = (value: number | null | undefined): FineRuleDraft["roundingMultiple"] =>
  value === 100 || value === 1000 ? (String(value) as "100" | "1000") : "1";

const emptyStep = (fromOccurrence: number, kind: FineStepDraft["kind"]): FineStepDraft => ({
  fromOccurrence: String(fromOccurrence),
  kind,
  value: "",
  unit: "",
  measureDescription: "",
  measureExecution: "",
});

export const newStepDraft = (fromOccurrence: number, kind: FineStepDraft["kind"] = "MONEY") =>
  emptyStep(fromOccurrence, kind);

/** Regla nueva del administrador (sin citas). */
export function newRuleDraft(processType: FineProcessType, taken: readonly string[]): FineRuleDraft {
  const base = processType === "IPA" ? "ipa" : "conducta";
  let key = base;
  for (let suffix = 2; taken.includes(key); suffix += 1) key = `${base}-${suffix}`;
  return {
    key,
    processType,
    conductName: "",
    conductDescription: "",
    sanctionKind: "PECUNIARY",
    base: "MONTHLY_FEE",
    steps: [emptyStep(1, "MONEY")],
    hasRecidivism: false,
    windowMonths: "",
    recidivismSubject: "",
    recidivismScope: "",
    modifiers: [],
    hasCap: false,
    capValue: "",
    capUnit: "",
    roundingMode: "",
    roundingMultiple: "1",
    basis: "",
    citations: [],
    conciliationRequirement: processType === "PSC" ? "NOT_REQUIRED" : "",
    onlyWithAffectedParty: false,
    upToOccurrence: "",
    conciliationCitations: [],
    origin: "ADMINISTRATOR",
    unverified: false,
  };
}

export function draftFromRule(rule: FineRule): FineRuleDraft {
  return {
    key: rule.key,
    processType: rule.processType,
    conductName: rule.conduct?.name ?? "",
    conductDescription: rule.conduct?.description ?? "",
    sanctionKind: rule.sanctionKind,
    base: rule.base ?? "",
    steps: rule.steps.map((step) =>
      "measure" in step
        ? {
            ...emptyStep(step.fromOccurrence, "MEASURE"),
            measureDescription: step.measure.description,
            measureExecution: step.measure.execution,
          }
        : { ...emptyStep(step.fromOccurrence, "MONEY"), value: String(step.value), unit: step.unit },
    ),
    hasRecidivism: rule.recidivism !== null,
    windowMonths: text(rule.recidivism?.windowMonths),
    recidivismSubject: rule.recidivism?.subject ?? "",
    recidivismScope: rule.recidivism?.scope ?? "",
    modifiers: rule.modifiers.map((modifier) => ({ ...modifier, percent: String(modifier.percent) })),
    hasCap: rule.cap !== null,
    capValue: text(rule.cap?.value),
    capUnit: rule.cap?.unit ?? "",
    roundingMode: rule.rounding?.mode ?? "",
    roundingMultiple: multipleText(rule.rounding?.multiple),
    basis: rule.basis ?? "",
    citations: rule.citations,
    conciliationRequirement: rule.conciliation?.requirement ?? "",
    onlyWithAffectedParty: rule.conciliation?.conditions.onlyWithAffectedParty ?? false,
    upToOccurrence: text(rule.conciliation?.conditions.upToOccurrence),
    conciliationCitations: rule.conciliation?.citations ?? [],
    origin: rule.origin,
    unverified: false,
  };
}

/** Los campos que la norma no define quedan vacíos: el administrador los completa. */
export function draftFromProposedRule(rule: ProposedFineRule): FineRuleDraft {
  const { recidivism, cap, rounding } = rule;
  const conciliation = rule.processType === "PSC" ? rule.conciliation : undefined;
  return {
    key: rule.key,
    processType: rule.processType,
    conductName: rule.conductName ?? "",
    conductDescription: rule.conductDescription ?? "",
    sanctionKind: rule.sanctionKind,
    base: rule.base ?? "",
    steps: rule.steps.map((step) =>
      step.measureDescription !== null || step.measureExecution !== null
        ? {
            ...emptyStep(step.fromOccurrence, "MEASURE"),
            measureDescription: step.measureDescription ?? "",
            measureExecution: step.measureExecution ?? "",
          }
        : { ...emptyStep(step.fromOccurrence, "MONEY"), value: text(step.value), unit: step.unit ?? "" },
    ),
    hasRecidivism:
      rule.steps.length > 1 ||
      recidivism.windowMonths !== null ||
      recidivism.subject !== null ||
      recidivism.scope !== null,
    windowMonths: text(recidivism.windowMonths),
    recidivismSubject: recidivism.subject ?? "",
    recidivismScope: recidivism.scope ?? "",
    modifiers: rule.modifiers.map((modifier) => ({ ...modifier, percent: text(modifier.percent) })),
    hasCap: cap.value !== null || cap.unit !== null,
    capValue: text(cap.value),
    capUnit: cap.unit ?? "",
    roundingMode: rounding.mode ?? "",
    roundingMultiple: multipleText(rounding.multiple as RoundingMultiple | null),
    basis: "",
    citations: rule.citations,
    conciliationRequirement: conciliation?.requirement ?? "",
    onlyWithAffectedParty: conciliation?.onlyWithAffectedParty ?? false,
    upToOccurrence: text(conciliation?.upToOccurrence),
    conciliationCitations: conciliation?.citations ?? [],
    origin: "AGENT",
    unverified: !rule.verified,
  };
}

/** «Asumir como propia»: la regla queda «definida por el administrador» (conserva sus citas válidas). */
export function assumeAsOwn(draft: FineRuleDraft): FineRuleDraft {
  return { ...draft, origin: "ADMINISTRATOR" };
}

