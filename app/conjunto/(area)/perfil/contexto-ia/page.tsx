import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { TenantDocumentsManager } from "@/domains/tenant-documents/components/tenant-documents-manager";
import {
  addTenantDocument,
  listTenantDocuments,
  removeTenantDocument,
} from "@/domains/tenant-documents/services/tenant-documents.actions";

export const metadata: Metadata = { title: "Contexto IA" };

export default function TenantDocumentsPage() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <SectionHeader
        title="Contexto IA"
        description="Reglamento de propiedad horizontal, manual de convivencia y demás documentos que el agente de IA consulta. Se acepta cualquier formato."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <TenantDocumentsContent />
      </Suspense>
    </div>
  );
}

async function TenantDocumentsContent() {
  const documents = await listTenantDocuments();
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <TenantDocumentsManager
        documents={documents}
        addAction={addTenantDocument}
        removeAction={removeTenantDocument}
      />
    </section>
  );
}
