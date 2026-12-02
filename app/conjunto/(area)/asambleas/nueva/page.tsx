import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { AssemblyCreateForm } from "@/domains/assemblies/components/assembly-create-form";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Registrar asamblea" };

export default function NewAssemblyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Asambleas"
        title="Registrar asamblea"
        description="Crea el expediente en borrador; luego cargas sus documentos."
      />
      <Suspense>
        <NewAssemblyContent />
      </Suspense>
    </>
  );
}

async function NewAssemblyContent() {
  await requireTenantCapability(CAPABILITY.AssembliesManage);
  return <AssemblyCreateForm />;
}
