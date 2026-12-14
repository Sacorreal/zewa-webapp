import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ChangePasswordForm } from "@/domains/member-profile/components/change-password-form";
import { CouncilSeatCard } from "@/domains/member-profile/components/council-seat-card";
import { MemberSignatureCard } from "@/domains/member-profile/components/member-signature-card";
import { PersonalDataCard } from "@/domains/member-profile/components/personal-data-card";
import { memberFullName } from "@/domains/member-profile/content/member-profile-labels";
import { getMyProfile, getMySignature } from "@/domains/member-profile/services/member-profile.actions";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Mi perfil" };

/** Perfil propio: cualquier persona con sesión en el conjunto, sin capacidad especial. */
export default function MyProfilePage() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="Mi perfil"
        description="Tus datos en este conjunto, tu contraseña y la firma que usas en las actas."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <MyProfileContent />
      </Suspense>
    </div>
  );
}

async function MyProfileContent() {
  await requireTenantSession();
  const [profile, signature] = await Promise.all([getMyProfile(), getMySignature()]);
  return (
    <>
      <PersonalDataCard profile={profile} />
      {profile.councilSeat && <CouncilSeatCard seat={profile.councilSeat} />}
      <MemberSignatureCard signature={signature} signerName={memberFullName(profile)} />
      <ChangePasswordForm />
    </>
  );
}
