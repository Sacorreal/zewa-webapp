import { PageHeader } from "@/components/layout/page-header";
import { CouncilTabs } from "@/domains/council/components/council-tabs";

/** Consejo de administración: vigente e historial; cada página verifica el rol de administrador. */
export default function CouncilLayout({ children }: LayoutProps<"/conjunto/consejo">) {
  return (
    <>
      <PageHeader
        eyebrow="Gobierno"
        title="Consejo de administración"
        description="Propietarios nombrados en el consejo. Cada nombramiento queda en firme cuando la persona lo acepta desde su correo."
      />
      <CouncilTabs />
      {children}
    </>
  );
}
