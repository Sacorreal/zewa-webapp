import { SectionHeader } from "@/components/layout/section-header";
import type { ProposalGap } from "../types/fine-schedule.types";
import type { FineRuleDraft } from "../validations/fine-schedule.schema";
import { FineRuleCard } from "./fine-rule-card";

const GROUPS = [
  { type: "IPA", title: "Participación en la asamblea (IPA)" },
  { type: "PSC", title: "Conductas de convivencia (PSC)" },
] as const;

/** Reglas agrupadas por tipo de proceso, en solo lectura. */
export function FineRuleList({ rules, gaps = [] }: { rules: readonly FineRuleDraft[]; gaps?: readonly ProposalGap[] }) {
  if (!rules.length) {
    return <p className="rounded-card bg-subtle px-4 py-3 text-sm text-ink-soft">No hay reglas.</p>;
  }
  return (
    <div className="flex flex-col gap-6">
      {GROUPS.map(({ type, title }) => {
        const group = rules.filter(({ processType }) => processType === type);
        if (!group.length) return null;
        return (
          <section key={type} className="flex flex-col gap-3">
            <SectionHeader title={title} />
            {group.map((rule) => (
              <FineRuleCard key={rule.key} rule={rule} gaps={gaps.filter(({ ruleKey }) => ruleKey === rule.key)} />
            ))}
          </section>
        );
      })}
    </div>
  );
}
