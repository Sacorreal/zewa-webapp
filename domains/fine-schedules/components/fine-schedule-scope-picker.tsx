"use client";

import { useRouter } from "next/navigation";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField } from "@/components/shared/form-field";
import { fineScheduleRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate } from "@/lib/format";
import { assemblyScopeLabel } from "../content/fine-schedule-labels";
import type { FineScheduleAssemblyScope } from "../types/fine-schedule.types";

const TENANT_SCOPE = "conjunto";

/**
 * Alcance de la tabla: la del conjunto (IPA y conductas de convivencia) o la
 * que fija el reglamento de una asamblea (solo su regla IPA).
 */
export function FineScheduleScopePicker({
  assemblies,
  assemblyId,
}: {
  assemblies: readonly FineScheduleAssemblyScope[];
  assemblyId: string | null;
}) {
  const router = useRouter();
  const choices = [
    { value: TENANT_SCOPE, label: "Tabla del conjunto" },
    ...assemblies.map((assembly) => ({
      value: assembly.id,
      label: `${assemblyScopeLabel(assembly)} del ${formatCalendarDate(assembly.heldOn)}${
        assembly.currentVersion ? ` · versión ${assembly.currentVersion}` : ""
      }`,
    })),
  ];

  return (
    <div className="max-w-xl">
      <FormField
        id="fine-schedule-scope"
        label="Alcance"
        hint="Una regla fijada por el reglamento de una asamblea solo se aplica a los procesos IPA de esa asamblea."
      >
        <ChoiceSelect
          id="fine-schedule-scope"
          choices={choices}
          value={assemblyId ?? TENANT_SCOPE}
          onChange={(value) => router.push(fineScheduleRoute(value === TENANT_SCOPE ? null : value))}
          placeholder="Elige el alcance"
        />
      </FormField>
    </div>
  );
}
