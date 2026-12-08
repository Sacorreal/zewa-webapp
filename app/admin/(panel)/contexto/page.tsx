import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { PLATFORM_CONTEXT_PURPOSE } from "@/domains/platform-context/content/platform-context.content";
import {
  addPlatformDocument,
  listPlatformDocuments,
  removePlatformDocument,
  updatePlatformDocument,
} from "@/domains/platform-context/services/platform-context.actions";
import { TenantDocumentsManager } from "@/domains/tenant-documents/components/tenant-documents-manager";

export const metadata: Metadata = { title: "Contexto ZEWA" };

export default function PlatformContextPage() {
  return (
    <>
      <PageHeader
        eyebrow="Administración global"
        title="Contexto ZEWA"
        description="Documentos que el agente de IA consulta en todos los conjuntos (p. ej. Ley 675 de 2001). Se aceptan archivos PDF y Markdown (.md)."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <PlatformContextContent />
      </Suspense>
    </>
  );
}

async function PlatformContextContent() {
  const documents = await listPlatformDocuments();
  return (
    <section className="w-full max-w-3xl rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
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
  );
}
