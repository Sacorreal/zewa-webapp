import { PageHeader } from "@/components/layout/page-header";
import { AuthorizationCatalogTabs } from "@/domains/authorization-catalog/components/authorization-catalog-tabs";

/** Catálogo global de permisos: los cambios aplican en todos los conjuntos. */
export default function AuthorizationCatalogLayout({ children }: LayoutProps<"/admin/roles">) {
  return (
    <>
      <PageHeader
        eyebrow="Administración global"
        title="Roles y capacidades"
        description="Qué puede hacer cada rol dentro de un conjunto. Los permisos se recalculan en cada petición: un cambio aquí aplica de inmediato en todos los conjuntos."
      />
      <AuthorizationCatalogTabs />
      {children}
    </>
  );
}
