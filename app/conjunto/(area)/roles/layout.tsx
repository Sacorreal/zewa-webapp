import { PageHeader } from "@/components/layout/page-header";
import { MembersTabs } from "@/domains/members/components/members-tabs";

/** Roles y responsabilidades: personas del conjunto y poderes; cada página verifica sus capacidades. */
export default function MembersLayout({ children }: LayoutProps<"/conjunto/roles">) {
  return (
    <>
      <PageHeader
        eyebrow="Gobierno"
        title="Roles y responsabilidades"
        description="Quién participa en el conjunto y con qué rol. Una persona puede tener varios roles; cada uno con su vigencia y su historial."
      />
      <MembersTabs />
      {children}
    </>
  );
}
