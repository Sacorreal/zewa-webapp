import { ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Fact } from "@/components/shared/fact";
import { StatusPill } from "@/components/shared/status-pill";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { ASSEMBLY_STATUS_LABELS, ASSEMBLY_TYPE_LABELS } from "../content/assembly-labels";
import type { AssemblyDetail as AssemblyDetailData } from "../types/assembly.types";
import { AssemblyDocumentsList } from "./assembly-documents-list";
import { AssemblyEditDialog } from "./assembly-edit-dialog";
import { AssemblyProxiesList } from "./assembly-proxies-list";
import { CloseAssemblyButton } from "./close-assembly-button";
import { DocumentChecklist } from "./document-checklist";
import { DocumentUploadPanel } from "./document-upload-panel";
import { ProxyRegisterPanel } from "./proxy-register-panel";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";

const STATUS_NOTES: Record<AssemblyDetailData["status"], string> = {
  DRAFT: "La fecha y el tipo se pueden corregir hasta cargar el primer documento o poder.",
  IN_PROGRESS: "La fecha y el tipo están fijos. Solo se pueden agregar documentos y poderes.",
  CLOSED: "Expediente cerrado: es de solo lectura.",
};

/** Expediente de la asamblea: datos, soportes y carga de documentos según su estado. */
export function AssemblyDetail({ assembly, scheme }: { assembly: AssemblyDetailData; scheme: UnitLocationScheme }) {
  const closed = assembly.status === "CLOSED";

  return (
    <>
      <Link
        href={TENANT_ROUTES.assemblies}
        className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Asambleas generales
      </Link>
      <PageHeader
        eyebrow="Expediente de asamblea"
        title={assembly.code}
        description={STATUS_NOTES[assembly.status]}
        actions={
          !closed && (
            <>
              {assembly.status === "DRAFT" && <AssemblyEditDialog assembly={assembly} />}
              <CloseAssemblyButton assembly={assembly} />
            </>
          )
        }
      />

      <section className="grid gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-4 sm:p-6">
        <Fact label="Tipo">{ASSEMBLY_TYPE_LABELS[assembly.type]}</Fact>
        <Fact label="Fecha de celebración">{formatCalendarDate(assembly.heldOn)}</Fact>
        <Fact label="Estado">
          <StatusPill {...ASSEMBLY_STATUS_LABELS[assembly.status]} />
        </Fact>
        <Fact label={closed ? "Cerrado" : "Documentos"}>
          {closed ? (
            <span className="flex items-center gap-1.5">
              <Lock className="size-4 text-petrol" aria-hidden="true" />
              {formatDateTime(assembly.closedAt)}
            </span>
          ) : (
            <span className="tabular-nums">{assembly.documentCount}</span>
          )}
        </Fact>
      </section>

      {!closed && assembly.missingRequired.length > 0 && (
        <p className="rounded-card border border-warning-soft bg-warning-soft px-4 py-3 text-sm text-warning-ink">
          Para cerrar el expediente falta: {assembly.missingRequired.join(", ")}.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-6">
          {!closed && <DocumentUploadPanel assembly={assembly} />}
          <AssemblyDocumentsList assembly={assembly} />
        </div>
        <DocumentChecklist documents={assembly.documents} />
      </div>

      <div className="flex flex-col gap-6">
        {!closed && <ProxyRegisterPanel assembly={assembly} scheme={scheme} />}
        <AssemblyProxiesList assembly={assembly} scheme={scheme} />
      </div>
    </>
  );
}
