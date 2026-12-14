import { Fact } from "@/components/shared/fact";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { memberDocument, memberFullName } from "../content/member-profile-labels";
import type { MemberProfile } from "../types/member-profile.types";
import { MemberContactForm } from "./member-contact-form";
import { ProfileCard } from "./profile-card";

/** Datos del censo en solo lectura (los mantiene la administración) y el teléfono editable. */
export function PersonalDataCard({ profile }: { profile: MemberProfile }) {
  return (
    <ProfileCard
      title="Datos personales"
      description="Tu nombre, documento y correo los registra la administración del conjunto. Si hay un error, pídele que lo corrija."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Fact label="Nombre">{memberFullName(profile)}</Fact>
        <Fact label="Documento">{memberDocument(profile)}</Fact>
        <Fact label="Correo">{profile.email}</Fact>
        <Fact label="Roles en el conjunto">{profile.roles.map(roleLabel).join(" · ")}</Fact>
      </div>
      <MemberContactForm phone={profile.phone} />
    </ProfileCard>
  );
}
