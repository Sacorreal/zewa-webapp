import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { TenantProfileForm } from "@/domains/tenant-profile/components/tenant-profile-form";
import { getTenantProfile } from "@/domains/tenant-profile/services/tenant-profile.actions";

export const metadata: Metadata = { title: "Perfil del conjunto" };

export default function TenantProfilePage() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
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
