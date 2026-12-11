import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { SANCTION_TYPE_INFO } from "@/domains/sanction-processes/content/sanction-labels";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY, hasCapability } from "@/lib/auth/capabilities";
import type { SanctionCase } from "../types/sanction-case.types";
import { AccountingPanel } from "./accounting-panel";
import { CaseDocuments } from "./case-documents";
import { CaseFacts, CaseTimerCard } from "./case-overview";
import { CaseDecisions, CaseSubmissions } from "./case-records";
import { CaseTimeline } from "./case-timeline";
import { type CouncilDecisionMode, CouncilDecisionForm } from "./council-decision-form";
import { CouncilSupportUploads } from "./council-support-uploads";
import { JudicialInquiryPanel, JudicialRulingPanel } from "./judicial-panels";
import { MeasureApplicationPanel } from "./measure-application-panel";

/** Formulario del Consejo que corresponde al estado del expediente y a las reglas de su flujo. */
function councilFormOf({ process, councilRules }: SanctionCase): CouncilDecisionMode | null {
  switch (process.status) {
    case "DEFENSE_REVIEW":
      return "DEFENSE";
    case "AWAITING_RESOLUTION":
      return councilRules.noDefenseConceptRequired ? "NO_DEFENSE_MOTIVATED" : "NO_DEFENSE";
    case "APPEAL_REVIEW":
      return "APPEAL";
    default:
      return null;
  }
}

function CouncilPanel({ sanctionCase }: { sanctionCase: SanctionCase }) {
  const { id, status } = sanctionCase.process;
  const mode = councilFormOf(sanctionCase);
  if (mode) {
    return (
      <>
        <CouncilDecisionForm processId={id} mode={mode} />
        <CouncilSupportUploads processId={id} origin="COUNCIL_SUPPORT" />
      </>
    );
  }
  if (status === "JUDICIAL_INQUIRY") return <JudicialInquiryPanel processId={id} />;
  if (status === "JUDICIAL_SUSPENDED") {
    return (
      <>
        <JudicialRulingPanel processId={id} />
        <CouncilSupportUploads processId={id} origin="JUDICIAL" />
      </>
    );
  }
  return null;
}

/**
 * Expediente sancionatorio: temporizador, acciones del rol según el estado,
 * datos fijados, documentos con su notificación, escritos, decisiones y paso
 * a paso. Las acciones se muestran por capacidad; zewa-api decide.
 */
export function SanctionCaseDetail({
  sanctionCase,
  capabilities,
}: {
  sanctionCase: SanctionCase;
  capabilities: readonly string[];
}) {
  const { process, timer, assessment, caseFile } = sanctionCase;
  const can = (key: (typeof CAPABILITY)[keyof typeof CAPABILITY]) => hasCapability(capabilities, key);
  const awaitsMeasure =
    process.status === "FIRM" &&
    sanctionCase.enforcement === "MEASURE_WITH_DURATION" &&
    can(CAPABILITY.SanctionMeasuresManage);
  return (
    <>
      <Link
        href={TENANT_ROUTES.sanctions}
        className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Procesos sancionatorios
      </Link>
      <PageHeader eyebrow="Expediente sancionatorio" title={process.code} description={SANCTION_TYPE_INFO[process.type].description} />
      {timer && <CaseTimerCard timer={timer} />}
      {can(CAPABILITY.SanctionsCouncilDecide) && <CouncilPanel sanctionCase={sanctionCase} />}
      {awaitsMeasure && assessment?.measure && (
        <MeasureApplicationPanel
          processId={process.id}
          measure={assessment.measure.description}
          judicialDeadline={caseFile.judicialDeadline}
        />
      )}
      <AccountingPanel
        processId={process.id}
        status={process.status}
        chargeOn={sanctionCase.caseFile.accountingChargeOn}
        canCharge={can(CAPABILITY.SanctionAccountingCharge)}
        canManagePayments={can(CAPABILITY.SanctionPaymentsManage)}
      />
      <CaseFacts sanctionCase={sanctionCase} />
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          <CaseDocuments sanctionCase={sanctionCase} canRecordNotices={can(CAPABILITY.SanctionNoticesManage)} />
          <CaseSubmissions sanctionCase={sanctionCase} canRecordPhysical={can(CAPABILITY.SanctionNoticesManage)} />
          <CaseDecisions sanctionCase={sanctionCase} />
        </div>
        <CaseTimeline sanctionCase={sanctionCase} />
      </div>
    </>
  );
}
