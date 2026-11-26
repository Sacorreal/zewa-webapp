import { PageHeader } from "@/components/layout/page-header";
import { ProfileTabs } from "@/domains/tenant-dashboard/components/profile-tabs";

/**
 * Perfil del conjunto: datos generales, inmuebles, censo y documentos de contexto. Se agrupan aquí
 * porque cambian poco; cada página verifica el rol de administrador.
 */
export default function TenantProfileLayout({ children }: LayoutProps<"/conjunto/perfil">) {
  return (
    <>
      <PageHeader
        eyebrow="Configuración"
        title="Perfil del conjunto"
        description="Datos base de la copropiedad. Cambian con poca frecuencia: revisa con cuidado antes de modificarlos."
      />
      <ProfileTabs />
      {children}
    </>
  );
}
