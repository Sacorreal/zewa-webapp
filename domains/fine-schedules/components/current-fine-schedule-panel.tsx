import { FilePlus2, RefreshCw, Table2 } from "lucide-react";
import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { EmptyState } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { fineScheduleEditorRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import type { CurrentFineSchedule } from "../types/fine-schedule.types";
import { FineScheduleVersionSummary } from "./fine-schedule-version-summary";
import { RequestProposalButton } from "./request-proposal-button";

interface CurrentFineSchedulePanelProps {
  schedule: CurrentFineSchedule | null;
  assemblyId: string | null;
  canManage: boolean;
  proposalRunning: boolean;
}

/** Versión vigente del alcance, con el aviso de tabla desactualizada. */
export function CurrentFineSchedulePanel({ schedule, assemblyId, canManage, proposalRunning }: CurrentFineSchedulePanelProps) {
  if (!schedule) {
    return (
      <EmptyState
        icon={Table2}
        title="Sin tabla confirmada"
        description={
          assemblyId
            ? "Los procesos IPA de esta asamblea se tasan con la tabla del conjunto o, si no la hay, con el valor de la sanción IPA configurado."
            : "Sin tabla, los procesos IPA se tasan con el valor de la sanción IPA configurado y no se pueden abrir procesos de convivencia (PSC)."
        }
        action={
          canManage && (
            <div className="flex flex-wrap justify-center gap-2">
              <RequestProposalButton assemblyId={assemblyId} running={proposalRunning} />
              <Link href={fineScheduleEditorRoute({ assemblyId })} className={buttonVariants({ variant: "outline" })}>
                <FilePlus2 data-icon="inline-start" aria-hidden="true" />
                Definir reglas a mano
              </Link>
            </div>
          )
        }
      />
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <SectionHeader
        title={`Tabla vigente · versión ${schedule.version}`}
        description="Es la única que se usa para tasar. Las versiones anteriores se conservan sin cambios."
        actions={
          canManage && (
            <Link
              href={fineScheduleEditorRoute({ versionId: schedule.id })}
              className={buttonVariants({ variant: "outline" })}
            >
              <FilePlus2 data-icon="inline-start" aria-hidden="true" />
              Nueva versión a partir de esta
            </Link>
          )
        }
      />
      {schedule.outdated && (
        <div className="flex flex-col gap-3 rounded-card border border-warning-ink/20 bg-warning-soft p-4 text-sm text-warning-ink sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <RefreshCw className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Se agregó, reemplazó o eliminó un documento normativo desde que se confirmó esta versión: la tabla puede
            estar desactualizada. Sigue aplicándose mientras no confirmes otra.
          </p>
          {canManage && (
            <RequestProposalButton
              assemblyId={assemblyId}
              running={proposalRunning}
              label="Proponer de nuevo"
              variant="outline"
            />
          )}
        </div>
      )}
      <FineScheduleVersionSummary schedule={schedule} />
    </section>
  );
}
