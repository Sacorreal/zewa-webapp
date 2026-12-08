import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SectionHeader } from "@/components/layout/section-header";
import { PLATFORM_CONTEXT_READ_ONLY_NOTE } from "@/domains/platform-context/content/platform-context.content";
import { listPlatformDocumentsForTenant } from "@/domains/platform-context/services/platform-context.actions";
import { ContextDocumentList } from "@/domains/tenant-documents/components/context-document-list";
import { TenantDocumentsManager } from "@/domains/tenant-documents/components/tenant-documents-manager";
import {
  addTenantDocument,
  listTenantDocuments,
  removeTenantDocument,
  updateTenantDocument,
} from "@/domains/tenant-documents/services/tenant-documents.actions";
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Contexto IA" };

const CARD_CLASS = "rounded-card border border-line bg-white p-5 shadow-card sm:p-6";

export default function TenantDocumentsPage() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-6">
        <SectionHeader
          title="Contexto del conjunto"
          description="Reglamento de propiedad horizontal, manual de convivencia y demás documentos propios del conjunto que el agente de IA consulta. Se aceptan archivos PDF y Markdown (.md)."
        />
        <Suspense fallback={<DetailSkeleton />}>
          <TenantDocumentsContent />
        </Suspense>
      </div>

      <div className="flex flex-col gap-6">
        <SectionHeader title="Contexto ZEWA" description={PLATFORM_CONTEXT_READ_ONLY_NOTE} />
        <Suspense fallback={<DetailSkeleton />}>
          <PlatformDocumentsContent />
        </Suspense>
      </div>
    </div>
  );
}

async function TenantDocumentsContent() {
  await requireTenantCapability(...VIEW_OR_MANAGE.documents);
  const documents = await listTenantDocuments();
  return (
    <section className={CARD_CLASS}>
      <TenantDocumentsManager
        documents={documents}
        actions={{
          add: addTenantDocument,
          update: updateTenantDocument,
          remove: removeTenantDocument,
        }}
      />
    </section>
  );
}

async function PlatformDocumentsContent() {
  const documents = await listPlatformDocumentsForTenant();
  return (
    <section className={CARD_CLASS}>
      {documents.length === 0 ? (
        <p className="text-sm text-ink-soft">ZEWA aún no ha publicado documentos generales.</p>
      ) : (
        <ContextDocumentList documents={documents} />
      )}
    </section>
  );
}
