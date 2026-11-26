import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { TenantProfileForm } from "@/domains/tenant-profile/components/tenant-profile-form";
import { getTenantProfile } from "@/domains/tenant-profile/services/tenant-profile.actions";

export const metadata: Metadata = { title: "Perfil del conjunto" };

export default function TenantProfilePage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        eyebrow="Configuración"
        title="Perfil del conjunto"
        description="Datos básicos de la copropiedad que verán residentes y propietarios."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <TenantProfileContent />
      </Suspense>
    </div>
  );
}

async function TenantProfileContent() {
  const profile = await getTenantProfile();
  return <TenantProfileForm profile={profile} />;
}
