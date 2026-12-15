import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { SectionHeader } from "@/components/layout/section-header";
import { MinimumWagesPanel } from "@/domains/platform-context/components/minimum-wages-panel";
import { PLATFORM_CONTEXT_PURPOSE } from "@/domains/platform-context/content/platform-context.content";
import {
  addPlatformDocument,
  listMinimumWages,
  listPlatformDocuments,
  removePlatformDocument,
  updatePlatformDocument,
} from "@/domains/platform-context/services/platform-context.actions";
import { TenantDocumentsManager } from "@/domains/tenant-documents/components/tenant-documents-manager";
import { todayInColombia } from "@/lib/format";

export const metadata: Metadata = { title: "Contexto ZEWA" };

export default function PlatformContextPage() {
  return (
    <>
      <PageHeader
        eyebrow="Administración global"
        title="Contexto ZEWA"
        description="Marco común a todos los conjuntos: los documentos que consulta el agente de IA y los valores de referencia del tasador de multas."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <PlatformContextContent />
      </Suspense>
    </>
  );
}

const SECTION_CLASS = "flex w-full max-w-3xl flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6";

async function PlatformContextContent() {
  const [documents, minimumWages] = await Promise.all([listPlatformDocuments(), listMinimumWages()]);
  const currentYear = Number(todayInColombia().slice(0, 4));
  return (
    <div className="flex flex-col gap-6">
      <section className={SECTION_CLASS}>
        <SectionHeader
          title="Documentos del agente de IA"
          description="Leyes, decretos y guías (p. ej. Ley 675 de 2001). Se aceptan archivos PDF y Markdown (.md)."
        />
        <TenantDocumentsManager
          documents={documents}
          purpose={PLATFORM_CONTEXT_PURPOSE}
          actions={{
            add: addPlatformDocument,
            update: updatePlatformDocument,
            remove: removePlatformDocument,
          }}
        />
      </section>
      <section className={SECTION_CLASS}>
        <SectionHeader title="Salario mínimo (SMMLV)" />
        <MinimumWagesPanel wages={minimumWages} currentYear={currentYear} />
      </section>
    </div>
  );
}
